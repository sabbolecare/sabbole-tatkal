async function loadAppVersion() {
    try {
        const version = await window.sabbole.getVersion();
        document.getElementById("appVersion").textContent = version;
    } catch (error) {
        document.getElementById("appVersion").textContent = "Unknown";
        console.error("Version load error:", error);
    }
}
loadAppVersion();
