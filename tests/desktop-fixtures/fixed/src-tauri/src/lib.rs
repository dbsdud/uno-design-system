pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("앱을 시작하지 못했습니다");
}
