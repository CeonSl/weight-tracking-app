use serde::{Deserialize, Serialize};
use tokio_postgres::{NoTls, Client};
use std::sync::Arc;
use tokio::sync::Mutex;
use tauri::Manager;
use chrono::NaiveDate;

#[derive(Debug, Serialize, Deserialize, Clone)]
struct WeightEntry {
    id: i32,
    weight: f32,
    #[serde(with = "date_serializer")]
    date: NaiveDate,
    notes: Option<String>,
}

mod date_serializer {
    use chrono::NaiveDate;
    use serde::{Deserialize, Deserializer, Serializer};

    pub fn serialize<S>(date: &NaiveDate, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: Serializer,
    {
        serializer.serialize_str(&date.format("%Y-%m-%d").to_string())
    }

    pub fn deserialize<'de, D>(deserializer: D) -> Result<NaiveDate, D::Error>
    where
        D: Deserializer<'de>,
    {
        let s = String::deserialize(deserializer)?;
        NaiveDate::parse_from_str(&s, "%Y-%m-%d").map_err(serde::de::Error::custom)
    }
}

#[derive(Debug, Serialize, Deserialize)]
struct NewWeightEntry {
    weight: f32,
    #[serde(with = "date_serializer")]
    date: NaiveDate,
    notes: Option<String>,
}

struct AppState {
    db: Arc<Mutex<Client>>,
}

#[tauri::command]
async fn get_weights(state: tauri::State<'_, AppState>) -> Result<Vec<WeightEntry>, String> {
    let client = state.db.lock().await;
    
    let rows = client
        .query(
            "SELECT id, weight, date, notes FROM weight_entries ORDER BY date DESC LIMIT 30",
            &[],
        )
        .await
        .map_err(|e| format!("Database error: {}", e))?;

    let entries: Vec<WeightEntry> = rows
        .iter()
        .map(|row| WeightEntry {
            id: row.get(0),
            weight: row.get(1),
            date: row.get(2),
            notes: row.get(3),
        })
        .collect();

    Ok(entries)
}

#[tauri::command]
async fn add_weight(
    entry: NewWeightEntry,
    state: tauri::State<'_, AppState>,
) -> Result<WeightEntry, String> {
    let client = state.db.lock().await;
    
    println!("Received entry: weight={}, date={}, notes={:?}", entry.weight, entry.date, entry.notes);
    
    let row = client
        .query_one(
            "INSERT INTO weight_entries (weight, date, notes) 
             VALUES ($1, $2, $3) 
             ON CONFLICT (date) DO UPDATE 
             SET weight = EXCLUDED.weight, notes = EXCLUDED.notes 
             RETURNING id, weight, date, notes",
            &[&entry.weight, &entry.date, &entry.notes],
        )
        .await
        .map_err(|e| {
            eprintln!("Database error details: {:?}", e);
            format!("Database error: {}", e)
        })?;

    Ok(WeightEntry {
        id: row.get(0),
        weight: row.get(1),
        date: row.get(2),
        notes: row.get(3),
    })
}

#[tauri::command]
async fn delete_weight(id: i32, state: tauri::State<'_, AppState>) -> Result<(), String> {
    let client = state.db.lock().await;
    
    client
        .execute("DELETE FROM weight_entries WHERE id = $1", &[&id])
        .await
        .map_err(|e| format!("Database error: {}", e))?;

    Ok(())
}

async fn init_database(client: &Client) -> Result<(), tokio_postgres::Error> {
    client
        .batch_execute(
            "CREATE TABLE IF NOT EXISTS weight_entries (
                id SERIAL PRIMARY KEY,
                weight REAL NOT NULL,
                date DATE NOT NULL DEFAULT CURRENT_DATE,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(date)
            );
            CREATE INDEX IF NOT EXISTS idx_weight_entries_date ON weight_entries(date DESC);
            
            -- Migrar datos existentes si la columna es DECIMAL
            DO $$
            BEGIN
                IF EXISTS (
                    SELECT 1 FROM information_schema.columns 
                    WHERE table_name = 'weight_entries' 
                    AND column_name = 'weight' 
                    AND data_type = 'numeric'
                ) THEN
                    ALTER TABLE weight_entries ALTER COLUMN weight TYPE REAL;
                END IF;
            END $$;",
        )
        .await?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_http::init())
        .setup(|app| {
            tauri::async_runtime::block_on(async {
                // Conexión a PostgreSQL
                let (client, connection) = tokio_postgres::connect(
                    "host=127.0.0.1 port=5433 user=postgres password=postgres dbname=weight_tracker",
                    NoTls,
                )
                .await
                .expect("Failed to connect to database");

                // Spawn connection en background
                tauri::async_runtime::spawn(async move {
                    if let Err(e) = connection.await {
                        eprintln!("Database connection error: {}", e);
                    }
                });

                // Inicializar tablas
                init_database(&client)
                    .await
                    .expect("Failed to initialize database");

                // Guardar estado
                app.manage(AppState {
                    db: Arc::new(Mutex::new(client)),
                });
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_weights, add_weight, delete_weight])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
