use std::{fs, path::PathBuf, thread, time::Duration};
use tauri::{Emitter, Manager};

#[tauri::command]
fn convert_all(app: tauri::AppHandle) -> Result<(), String> {
    let folder: PathBuf = app.path().picture_dir().map_err(|e| e.to_string())?.join("변환할 사진");
    let photos: Vec<PathBuf> = fs::read_dir(folder)
        .map_err(|e| e.to_string())?
        .flatten()
        .map(|entry| entry.path())
        .collect();
    thread::spawn(move || {
        let total = photos.len();
        for (index, photo) in photos.iter().enumerate() {
            convert(photo);
            let _ = app.emit("progress", (index + 1, total));
        }
    });
    Ok(())
}

fn convert(photo: &PathBuf) {
    let _ = fs::copy(photo, photo.with_extension("converted"));
    thread::sleep(Duration::from_secs(4));
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![convert_all])
        .run(tauri::generate_context!())
        .expect("앱을 시작하지 못했습니다");
}
