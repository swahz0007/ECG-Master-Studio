/**
 * ECGViewer - 设置模块
 * 处理考试模式、开发模式切换及设置界面展示
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.Settings = {
    /**
     * 初始化设置模块
     */
    init: function () {
        this.createSettingsPanel();
        this.bindEvents();
    },

    /**
     * 创建设置面板 HTML
     */
    createSettingsPanel: function () {
        const panel = document.createElement('div');
        panel.id = 'settingsPanel';
        panel.className = 'settings-panel hidden';
        panel.innerHTML = `
            <div class="settings-header">
                <h3 data-translate-key="configSettings">配置</h3>
                <button id="closeSettingsBtn" class="close-btn">&times;</button>
            </div>
            <div class="settings-content">
                <div class="settings-group">
                    <h4 data-translate-key="modeLabel">模式:</h4>
                    <div class="settings-option">
                        <input type="radio" id="examModeRadio" name="modeSetting" value="exam" ${ECGViewer.State.examMode ? 'checked' : ''}>
                        <label for="examModeRadio">
                            <span data-translate-key="examMode">考试模式</span>
                            <small class="block text-gray-500" data-translate-key="examModeDescription">隐藏文件名，适合教学使用</small>
                        </label>
                    </div>
                    <div class="settings-option">
                        <input type="radio" id="devModeRadio" name="modeSetting" value="dev" ${ECGViewer.State.devMode ? 'checked' : ''}>
                        <label for="devModeRadio">
                            <span data-translate-key="devMode">开发模式</span>
                            <small class="block text-gray-500" data-translate-key="devModeDescription">显示完整文件名，方便调试</small>
                        </label>
                    </div>
                </div>
                <div class="settings-group">
                    <h4>语言 / Language</h4>
                    <div class="settings-option">
                        <input type="radio" id="langZhRadio" name="langSetting" value="zh" ${ECGViewer.I18n.currentLanguage === 'zh' ? 'checked' : ''}>
                        <label for="langZhRadio">
                            <span>中文</span>
                        </label>
                    </div>
                    <div class="settings-option">
                        <input type="radio" id="langEnRadio" name="langSetting" value="en" ${ECGViewer.I18n.currentLanguage === 'en' ? 'checked' : ''}>
                        <label for="langEnRadio">
                            <span>English</span>
                        </label>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(panel);

        const toggleBtn = document.createElement('button');
        toggleBtn.id = 'settingsToggleBtn';
        toggleBtn.className = 'settings-toggle-btn';
        toggleBtn.innerHTML = '⚙️'; // 可以替换为 SVG
        toggleBtn.title = ECGViewer.I18n.translate('configSettings');
        document.body.appendChild(toggleBtn);

        ECGViewer.Elements.settingsPanel = panel;
        ECGViewer.Elements.settingsToggleBtn = toggleBtn;
    },

    /**
     * 绑定事件
     */
    bindEvents: function () {
        const self = this;
        const Elements = ECGViewer.Elements;
        const State = ECGViewer.State;

        // 打开/关闭面板
        Elements.settingsToggleBtn.addEventListener('click', () => {
            Elements.settingsPanel.classList.toggle('hidden');
        });

        document.getElementById('closeSettingsBtn').addEventListener('click', () => {
            Elements.settingsPanel.classList.add('hidden');
        });

        // 监听模式切换
        const radios = document.querySelectorAll('input[name="modeSetting"]');
        radios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                if (e.target.value === 'exam') {
                    State.examMode = true;
                    State.devMode = false;
                } else {
                    State.examMode = false;
                    State.devMode = true;
                }

                // 触发界面更新
                ECGViewer.FileHandler.updateFileNameDisplay();
                ECGViewer.I18n.updateUIText();
            });
        });

        // 监听语言切换
        const langRadios = document.querySelectorAll('input[name="langSetting"]');
        langRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                ECGViewer.I18n.currentLanguage = e.target.value;
                ECGViewer.I18n.updateUIText();
            });
        });

        // 点击外部关闭面板
        document.addEventListener('click', (e) => {
            if (!Elements.settingsPanel.contains(e.target) && e.target !== Elements.settingsToggleBtn) {
                Elements.settingsPanel.classList.add('hidden');
            }
        });
    }
};

