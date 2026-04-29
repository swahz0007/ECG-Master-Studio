/**
 * ECGViewer - 配置常量模块
 * 包含所有全局配置常量和导联定义
 */

// 创建全局命名空间
window.ECGViewer = window.ECGViewer || {};

ECGViewer.Config = {
    // 显示窗口设置
    displayWindowSeconds: 10,
    targetAnimationDurationSeconds: 10,

    // 标准12导联顺序
    standardDisplayOrder: ["I", "II", "III", "aVR", "aVL", "aVF", "V1", "V2", "V3", "V4", "V5", "V6"],

    // 中值心电图概览排列顺序 (3行4列)
    newMedianOverviewOrder: [
        "I", "aVR", "V1", "V4",
        "II", "aVL", "V2", "V5",
        "III", "aVF", "V3", "V6"
    ],

    // 默认显示的导联
    defaultLeads: ["II", "V1", "V5"],

    // 二进制数据中导联的顺序
    binaryDataLeadOrder: ['I', 'II', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'III', 'aVR', 'aVL', 'aVF'],

    // 颜色预设
    colorPresets: {
        'classic': { nameKey: 'classicBlack', color: '#000000' }
    },

    // 标准比例尺参数
    STANDARD_PIXELS_PER_MV: 40,      // 10mm/mV, 1mm=4px
    STANDARD_PIXELS_PER_SECOND: 250  // 25mm/s, 1mm=10px, 1s=250px
};

// 共享状态对象
ECGViewer.State = {
    // 图表实例
    chartInstances: {},
    medianChartInstances: {},

    // 数据存储
    fullLeadData: {},
    medianLeadData: {},
    patientInfo: {},
    ecgMeasurements: {},
    medianIntervalData: {},
    medianAmplitudeData: {},

    // 采样率和数据长度
    currentSampleRate: 500,
    maxDataLength: 0,
    displayPoints: 0,

    // 动画状态
    isAnimationRunning: false,
    isAnimationPaused: false,
    animationDirection: 'rtl',
    animationFrameId: null,
    currentDataIndex: 0,
    chartWriteIndex: 0,
    lastFrameTime: 0,
    pointsProcessedPerSecond: 0,

    // 视图状态
    isMedianViewActive: false,
    isDetailedViewMode: false,
    currentDetailedLead: null,

    // Sokolow-Lyon指数
    sokolowV1S_uV: null,
    sokolowV5R_uV: null,

    // Y轴范围
    globalYAxisMax: 3000,
    globalYAxisMin: -3000,

    // 可用导联和静态/初始数据
    availableLeads: [],
    initialChartData: {},
    staticChartData: {},

    // 多文件处理
    loadedXmlFiles: [],
    currentFileIndex: -1,
    unshownXmlFiles: [],

    // Matrix参数存储
    parsedMatrixDataStore: [],
    parsedGlobalDataStore: {},

    // 设置状态
    examMode: true,  // 默认开启考试模式
    devMode: false
};

// DOM元素引用（延迟初始化）
ECGViewer.Elements = {};

// 初始化DOM元素引用
ECGViewer.initElements = function () {
    ECGViewer.Elements = {
        rhythmControlsDiv: document.getElementById('rhythmControls'),
        leadSelectionDiv: document.getElementById('leadSelectionContainer'),
        startPauseButton: document.getElementById('startPauseButton'),
        stopButton: document.getElementById('stopButton'),
        toggleMedianViewButton: document.getElementById('toggleMedianViewButton'),
        fileInputElement: document.getElementById('fileInput'),
        directionRadioButtons: document.querySelectorAll('input[name="animationDirection"]'),
        fileNameDisplay: document.getElementById('fileNameDisplay'),
        ecgInfoContainer: document.getElementById('ecg-info-container'),
        rhythmGridContainer: document.getElementById('ecg-grid-container'),
        medianGridContainer: document.getElementById('medianGridContainer'),
        colorPresetTabsDiv: document.getElementById('colorPresetTabsContainer'),
        medianDetailedTooltip: document.getElementById('medianDetailedTooltip'),
        selectAllLeadsButton: document.getElementById('selectAllLeadsButton'),
        clearAllLeadsButton: document.getElementById('clearAllLeadsButton'),
        loaderDiv: document.getElementById('loader'),
        errorMsgDiv: document.getElementById('errorMessage'),
        infoMsgDiv: document.getElementById('infoMessage'),
        leadCheckboxGroup: document.getElementById('leadCheckboxGroup'),
        languageSwitcher: document.getElementById('languageSwitcher'),
        randomSelectButton: document.getElementById('randomSelectButton'),
        competitionDemoButton: document.getElementById('competitionDemoButton')
    };
};
