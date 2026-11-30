
document.addEventListener("DOMContentLoaded", () => {
    const saveBtn = document.getElementById("submit-btn");
    const importBtn = document.getElementById("import-data-btn");
    const fileInput = document.getElementById("import-data-file");
    const clearBtn = document.getElementById("clear-btn");

    // केवल सुरक्षित सामान्य सेटिंग्स की अनुमति
    const allowedFields = [
        "paymentMethod",
        "backupPaymentMethod",
        "paymentManual",
        "noFood",
        "autoUpgradation",
        "racallowed",
        "confirmberths",
        "reservationchoice",
        "prefcoach"
    ];

    const radioGroups = [
        "travelInsuranceOpted"
    ];

    function showMessage(message) {
        const status = document.getElementById("desc");

        if (status) {
            status.textContent = message;
        } else {
            alert(message);
        }
    }

    // सुरक्षित सेटिंग्स इकट्ठा करना
    function collectSettings() {
        const settings = {};

        allowedFields.forEach(id => {
            const field = document.getElementById(id);

            if (!field) return;

            if (field.type === "checkbox") {
                settings[id] = field.checked;
            } else {
                settings[id] = field.value;
            }
        });

        radioGroups.forEach(name => {
            const selected = document.querySelector(
                `input[type="radio"][name="${name}"]:checked`
            );

            if (selected) {
                settings[name] = selected.value;
            }
        });

        return settings;
    }

    // सुरक्षित सेटिंग्स को स्क्रीन पर लागू करना
    function applySettings(settings) {
        allowedFields.forEach(id => {
            if (!Object.prototype.hasOwnProperty.call(settings, id)) {
                return;
            }

            const field = document.getElementById(id);

            if (!field) return;

            if (field.type === "checkbox") {
                if (typeof settings[id] === "boolean") {
                    field.checked = settings[id];
                }
            } else if (typeof settings[id] === "string") {
                field.value = settings[id];
            }
        });

        radioGroups.forEach(name => {
            if (!Object.prototype.hasOwnProperty.call(settings, name)) {
                return;
            }

            if (typeof settings[name] !== "string") return;

            const radio = document.querySelector(
                `input[type="radio"][name="${name}"][value="${CSS.escape(settings[name])}"]`
            );

            if (radio) radio.checked = true;
        });
    }

    // Save & Export
    if (saveBtn) {
        saveBtn.addEventListener("click", () => {
            try {
                const backup = {
                    app: "SABBOLE",
                    version: 1,
                    exportedAt: new Date().toISOString(),
                    settings: collectSettings()
                };

                const blob = new Blob(
                    [JSON.stringify(backup, null, 2)],
                    { type: "application/json" }
                );

                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");

                link.href = url;
                link.download = "SABBOLE-Settings.json";

                document.body.appendChild(link);
                link.click();
                link.remove();

                setTimeout(() => URL.revokeObjectURL(url), 1000);

                showMessage("Settings Export Successfully!");
            } catch (error) {
                console.error("Export Error:", error);
                showMessage("Export Failed!");
            }
        });
    }

    // Import बटन
    if (importBtn && fileInput) {
        importBtn.addEventListener("click", () => {
            fileInput.click();
        });

        fileInput.addEventListener("change", async () => {
            const file = fileInput.files[0];

            if (!file) return;

            try {
                // 1 MB से बड़ी फाइल स्वीकार नहीं होगी
                if (file.size > 1024 * 1024) {
                    throw new Error("File size is too large.");
                }

                const text = await file.text();
                const backup = JSON.parse(text);

                if (
                    !backup ||
                    backup.app !== "SABBOLE" ||
                    backup.version !== 1 ||
                    !backup.settings ||
                    typeof backup.settings !== "object" ||
                    Array.isArray(backup.settings)
                ) {
                    throw new Error("Invalid SABBOLE backup file.");
                }

                applySettings(backup.settings);

                showMessage("Settings Imported Successfully!");
            } catch (error) {
                console.error("Import Error:", error);
                showMessage("Invalid or unsupported backup file!");
            } finally {
                fileInput.value = "";
            }
        });
    }

    // केवल सुरक्षित सेटिंग्स Clear करना
    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            const confirmClear = confirm(
                "क्या आप सुरक्षित सामान्य सेटिंग्स को रीसेट करना चाहते हैं?"
            );

            if (!confirmClear) return;

            allowedFields.forEach(id => {
                const field = document.getElementById(id);

                if (!field) return;

                if (field.type === "checkbox") {
                    field.checked = field.defaultChecked;
                } else if (field.tagName === "SELECT") {
                    const defaultOption = Array.from(field.options)
                        .find(option => option.defaultSelected);

                    field.selectedIndex = defaultOption
                        ? defaultOption.index
                        : 0;
                } else {
                    field.value = field.defaultValue;
                }
            });

            radioGroups.forEach(name => {
                const radios = document.querySelectorAll(
                    `input[type="radio"][name="${name}"]`
                );

                radios.forEach(radio => {
                    radio.checked = radio.defaultChecked;
                });
            });

            showMessage("Settings Reset Successfully!");
        });
    }

    console.log("SABBOLE UI System Loaded Successfully!");
});