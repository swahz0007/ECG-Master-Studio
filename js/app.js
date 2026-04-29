/**
 * ECGViewer - 应用入口模块
 * 初始化应用程序
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.App = {
    /**
     * 初始化应用
     */
    init: function () {
        console.log('ECGViewer 模块化版本初始化...');

        // 初始化DOM元素引用
        ECGViewer.initElements();

        // 初始化事件监听器
        ECGViewer.EventHandlers.initEventListeners();
        ECGViewer.EventHandlers.initDOMLoadedEvents();

        // 初始化UI文本
        ECGViewer.I18n.updateUIText();

        // 初始化设置模块
        if (ECGViewer.Settings) {
            ECGViewer.Settings.init();
        }

        // 初始化复赛辅助与全局异常兜底
        if (ECGViewer.DemoAssistant) {
            ECGViewer.DemoAssistant.bindGlobalSafetyHandlers();
        }

        // 禁用控件直到加载数据
        var Elements = ECGViewer.Elements;
        Elements.startPauseButton.disabled = true;
        Elements.stopButton.disabled = true;
        Elements.toggleMedianViewButton.disabled = true;
        Elements.selectAllLeadsButton.disabled = true;
        Elements.clearAllLeadsButton.disabled = true;
        if (Elements.randomSelectButton) {
            Elements.randomSelectButton.disabled = true;
        }
        if (Elements.competitionDemoButton) {
            Elements.competitionDemoButton.disabled = true;
        }
        Elements.directionRadioButtons.forEach(function (radio) { radio.disabled = true; });

        console.log('ECGViewer 初始化完成');
    }
};

// DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', function () {
    ECGViewer.App.init();
});
