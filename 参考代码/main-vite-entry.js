/**
 * ECGViewer - Vite 入口文件
 * 使用ES模块导入所有依赖
 */

// 导入Chart.js
import Chart from 'chart.js/auto';
window.Chart = Chart;

// 导入Three.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
window.THREE = THREE;
window.OrbitControls = OrbitControls;

// 导入核心模块
import '../js/config.js';
import '../js/i18n.js';
import '../js/utils.js';
import '../js/ecgScale.js';

// 导入Chart.js插件
import '../js/plugins/ecgGridPlugin.js';
import '../js/plugins/ecgLoopMarkerPlugin.js';

// 导入功能模块
import '../js/chartBindings.js';
import '../js/medianCharts.js';
import '../js/animation.js';
import '../js/viewController.js';
import '../js/matrixParameters.js';
import '../js/xmlParser.js';
import '../js/fileHandler.js';
import '../js/eventHandlers.js';

// 导入3D向量系统
import '../js/vectorSystem.js';

// 导入应用入口
import '../js/app.js';

console.log('ECGViewer - Vite模块加载完成');
