/**
 * 心律失常机制全解 - 折返动画教学模块
 * 功能：动画演示各种心律失常的电生理机制
 * 
 * 版权：广西医科大学第一附属医院心电诊断科
 * 作者：秦超
 */

var ReentryTool = {
    // 状态
    isVisible: false,
    mode: 'stop',
    isCoumel: false,
    globalSpeed: 1.0,
    animId: null,

    // DOM 元素引用
    windowEl: null,
    legendPanel: null,
    coumelControls: null,
    singleView: null,
    splitView: null,
    btnCoumel: null,
    mainCard: null,

    // 渲染器实例
    mainRenderer: null,
    leftRenderer: null,
    centerRenderer: null,
    rightRenderer: null,

    // 颜色配置
    COLORS: {
        NORMAL: { main: '#0284c7', light: '#7dd3fc' },
        REENTRY: { main: '#dc2626', light: '#fca5a5' },
        WPW: { main: '#9333ea', light: '#d8b4fe' },
        AVNRT: { main: '#059669', light: '#6ee7b7' },
        AT: { main: '#059669', light: '#6ee7b7' },
        AFIB: { main: '#7c3aed', light: '#a78bfa' }
    },

    /**
     * 初始化模块
     */
    init: function () {
        this.createWindow();
        this.bindEvents();
    },

    /**
     * 创建 SVG 模板
     */
    createHeartSVG: function (uid) {
        return `
        <svg width="100%" viewBox="0 0 340 340" class="reentry-heart-svg" data-uid="${uid}" style="overflow: visible;">
            <defs>
                <linearGradient id="reentry-grad-muscle-${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#f1f5f9" />
                    <stop offset="100%" stop-color="#cbd5e1" />
                </linearGradient>
                <linearGradient id="reentry-grad-active-fusion-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#e9d5ff" />
                    <stop offset="60%" stop-color="#fdba74" />
                    <stop offset="100%" stop-color="#d8b4fe" />
                </linearGradient>
                <radialGradient id="reentry-grad-node-${uid}" cx="30%" cy="30%" r="70%">
                    <stop offset="0%" stop-color="#fef3c7" />
                    <stop offset="100%" stop-color="#d97706" />
                </radialGradient>
            </defs>

            <!-- 旁路 -->
            <path d="M 255 220 C 290 190, 290 100, 255 70" fill="none" stroke="#64748b"
                stroke-width="2.5" stroke-dasharray="5 5" opacity="0.4" class="reentry-bypass-line" />
            <text x="305" y="145" text-anchor="middle" font-size="11" fill="#64748b" font-weight="600" style="pointer-events: none;">
                旁路 (Bypass)
            </text>

            <!-- 心房 -->
            <g class="reentry-atrium-group">
                <rect x="95" y="30" width="150" height="85" rx="24" class="reentry-chamber reentry-atrium-rect" fill="url(#reentry-grad-muscle-${uid})" stroke="#94a3b8" stroke-width="2" />
                <text x="170" y="75" text-anchor="middle" class="reentry-label-main" style="pointer-events: none;">
                    心房
                </text>
            </g>

            <!-- 心室 -->
            <g class="reentry-ventricle-group">
                <path d="M 95 180 L 245 180 L 245 260 C 245 310, 95 310, 95 260 Z" class="reentry-chamber reentry-ventricle-path"
                    fill="url(#reentry-grad-muscle-${uid})" stroke="#94a3b8" stroke-width="2" />
                <!-- 传导系统 -->
                <path d="M 170 148 L 170 190 L 130 250 M 170 190 L 210 250" class="reentry-conduction-system" />
                
                <text x="170" y="280" text-anchor="middle" class="reentry-label-main" style="pointer-events: none;">
                    心室
                </text>
                <text x="140" y="215" text-anchor="end" class="reentry-label-bundle" style="pointer-events: none;">RBB</text>
                <text x="200" y="215" text-anchor="start" class="reentry-label-bundle" style="pointer-events: none;">LBB</text>
            </g>

            <!-- 房室结 -->
            <g class="reentry-av-node-group">
                <circle cx="170" cy="148" r="8" class="reentry-node-visual reentry-av-node-circle" fill="url(#reentry-grad-node-${uid})" stroke="none" />
                <path class="reentry-dual-path-visual" d="M 166 140 C 162 148, 162 156, 166 156 M 174 140 C 178 148, 178 156, 174 156" fill="none"
                    stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity="0" />
            </g>

            <!-- 粒子层 -->
            <g class="reentry-signal-layer-1"></g>
            <circle r="6" opacity="0" class="reentry-head-dot reentry-head-dot-1" />
            <g class="reentry-signal-layer-2"></g>
            <circle r="6" opacity="0" class="reentry-head-dot reentry-head-dot-2" />
            <g class="reentry-signal-layer-3"></g>
            <circle r="6" opacity="0" class="reentry-head-dot reentry-head-dot-3" />
            <g class="reentry-signal-layer-4"></g>
            <circle r="6" opacity="0" class="reentry-head-dot reentry-head-dot-4" />
            <g class="reentry-signal-layer-5"></g>
            <circle r="6" opacity="0" class="reentry-head-dot reentry-head-dot-5" />
        </svg>`;
    },

    /**
     * 心脏渲染器类
     */
    createRenderer: function (containerId, uid) {
        var self = this;
        var container = document.getElementById(containerId);
        container.innerHTML = this.createHeartSVG(uid);

        var renderer = {
            uid: uid,
            el: container.querySelector('.reentry-heart-svg'),
            atriumRect: null,
            ventriclePath: null,
            avNodeCircle: null,
            dualPathVisual: null,
            bypassPath: null,
            hisSystem: null,
            dots: [],
            cycleProgress: 0,
            lastTimestamp: 0,
            afibLastBeatTime: 0,
            afibRRInterval: 800
        };

        renderer.atriumRect = renderer.el.querySelector('.reentry-atrium-rect');
        renderer.ventriclePath = renderer.el.querySelector('.reentry-ventricle-path');
        renderer.avNodeCircle = renderer.el.querySelector('.reentry-av-node-circle');
        renderer.dualPathVisual = renderer.el.querySelector('.reentry-dual-path-visual');
        renderer.bypassPath = renderer.el.querySelector('.reentry-bypass-line');
        renderer.hisSystem = renderer.el.querySelector('.reentry-conduction-system');

        // 初始化粒子
        for (var i = 1; i <= 5; i++) {
            var layer = renderer.el.querySelector('.reentry-signal-layer-' + i);
            var head = renderer.el.querySelector('.reentry-head-dot-' + i);
            var trails = [];
            for (var t = 0; t < 50; t++) {
                var circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                circle.setAttribute("r", 0);
                circle.classList.add("reentry-trail-dot");
                layer.appendChild(circle);
                trails.push(circle);
            }
            renderer.dots.push({ layer: layer, head: head, trails: trails, history: [] });
        }

        renderer.reset = function () {
            var r = this;
            r.dots.forEach(function (d) {
                d.head.style.opacity = 0;
                d.history.length = 0;
                d.trails.forEach(function (t) { t.setAttribute('r', 0); t.style.opacity = 0; });
            });
            r.cycleProgress = 0;
            r.lastTimestamp = 0;

            r.atriumRect.setAttribute('fill', 'url(#reentry-grad-muscle-' + r.uid + ')');
            r.atriumRect.classList.remove('reentry-active', 'reentry-active-wpw', 'reentry-active-avnrt', 'reentry-active-fusion', 'reentry-active-reentry', 'reentry-active-at', 'reentry-active-afib-atrium');

            r.ventriclePath.setAttribute('fill', 'url(#reentry-grad-muscle-' + r.uid + ')');
            r.ventriclePath.classList.remove('reentry-active', 'reentry-active-wpw', 'reentry-active-avnrt', 'reentry-active-fusion', 'reentry-active-reentry', 'reentry-active-afib-ventricle');

            r.avNodeCircle.setAttribute('fill', 'url(#reentry-grad-node-' + r.uid + ')');
            r.avNodeCircle.classList.remove('reentry-active-avnrt');
            r.avNodeCircle.setAttribute('r', 8);

            r.dualPathVisual.style.opacity = 0;
            r.bypassPath.classList.remove('reentry-active', 'reentry-active-wpw', 'reentry-active-reentry');
            r.hisSystem.classList.remove('reentry-active');
        };

        renderer.updateSystem = function (idx, x, y, isVisible, isShadow, config) {
            var d = this.dots[idx];
            var len = d.trails.length;

            if (!isVisible && !isShadow) {
                d.head.style.opacity = 0;
                if (d.history.length > 0) d.history.pop();
            } else {
                d.history.unshift({ x: x, y: y });
                if (d.history.length > len) d.history.pop();
                if (!isShadow) {
                    d.head.style.opacity = 1;
                    d.head.setAttribute('cx', x);
                    d.head.setAttribute('cy', y);
                    d.head.setAttribute('fill', config.light);
                } else {
                    d.head.style.opacity = 0;
                }
            }

            for (var i = 0; i < len; i++) {
                var p = d.trails[i];
                var pos = d.history[i];
                if (pos && !isShadow && isVisible) {
                    var progress = i / len;
                    var size = 7 * (1 - Math.pow(progress, 1.2));
                    var opacity = 1.0 * (1 - Math.pow(progress, 0.8));
                    var fill = config.main;
                    if (i < 10) fill = config.light;
                    p.setAttribute('cx', pos.x);
                    p.setAttribute('cy', pos.y);
                    p.setAttribute('r', Math.max(0, size));
                    p.style.opacity = opacity;
                    p.setAttribute('fill', fill);
                } else {
                    p.setAttribute('r', 0);
                }
            }
        };

        return renderer;
    },

    /**
     * 创建浮动窗口
     */
    createWindow: function () {
        var self = this;

        var win = document.createElement('div');
        win.id = 'reentry-window';
        win.className = 'reentry-window hidden';
        win.innerHTML = `
            <div class="reentry-glass-card">
                <div class="reentry-titlebar">
                    <span class="reentry-title">心律失常机制全解</span>
                    <div class="reentry-titlebar-right">
                        <span class="reentry-subtitle">Advanced EP Lab</span>
                        <button class="reentry-close-btn" title="关闭">×</button>
                    </div>
                </div>

                <div class="reentry-content">
                    <!-- 渲染容器 -->
                    <div class="reentry-render-area">
                        <!-- 单视图 (默认) -->
                        <div id="reentry-single-view-container" class="reentry-view-visible">
                        </div>

                        <!-- 三联屏对比视图 (Coumel 模式) -->
                        <div id="reentry-split-view-container" class="reentry-view-hidden">
                            <div class="reentry-comparison-grid">
                                <div class="reentry-split-col">
                                    <span class="reentry-split-label reentry-split-label-normal">1. 正常传导</span>
                                    <div id="reentry-left-view-container"></div>
                                    <p class="reentry-split-desc">窄QRS<br>频率: 200bpm<br>基准对照</p>
                                </div>
                                <div class="reentry-split-divider"></div>
                                <div class="reentry-split-col">
                                    <span class="reentry-split-label reentry-split-label-rbb">2. RBB 阻滞</span>
                                    <div id="reentry-center-view-container"></div>
                                    <p class="reentry-split-desc reentry-split-desc-blue">宽QRS (LBBB形)<br>频率: ~195bpm<br><strong>TCL 无明显变化</strong></p>
                                </div>
                                <div class="reentry-split-divider"></div>
                                <div class="reentry-split-col">
                                    <span class="reentry-split-label reentry-split-label-lbb">3. LBB 阻滞</span>
                                    <div id="reentry-right-view-container"></div>
                                    <p class="reentry-split-desc reentry-split-desc-red">宽QRS (RBBB形)<br>频率: ~140bpm<br><strong>TCL 显著延长</strong></p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 控制栏：Coumel 开关 -->
                    <div id="reentry-coumel-toggle-container" class="hidden">
                        <button id="reentry-btn-coumel" class="reentry-coumel-btn">
                            <div class="reentry-coumel-indicator" id="reentry-coumel-indicator"></div>
                            <span>开启 Coumel 定律验证 (束支阻滞对比)</span>
                        </button>
                    </div>

                    <!-- 速度控制 -->
                    <div class="reentry-speed-control">
                        <div class="reentry-speed-header">
                            <span class="reentry-speed-label">Speed Control</span>
                            <span id="reentry-speed-display" class="reentry-speed-value">1.0x</span>
                        </div>
                        <input type="range" id="reentry-speed-slider" min="0.1" max="2.0" step="0.1" value="1.0" class="reentry-speed-slider">
                    </div>

                    <!-- 说明面板 -->
                    <div id="reentry-legend-panel" class="reentry-legend-panel">
                        <div class="reentry-legend-placeholder">
                            <p>请点击下方按钮选择演示模式</p>
                        </div>
                    </div>

                    <!-- 模式选择按钮 -->
                    <div class="reentry-mode-grid">
                        <button data-mode="normal" class="reentry-mode-btn reentry-mode-btn-normal">正常心律</button>
                        <button data-mode="afib" class="reentry-mode-btn reentry-mode-btn-afib">心房颤动</button>
                        <button data-mode="at" class="reentry-mode-btn reentry-mode-btn-at">房性心动过速</button>
                        <button data-mode="reentry" class="reentry-mode-btn reentry-mode-btn-reentry">房室折返 (AVRT)</button>
                        <button data-mode="avnrt" class="reentry-mode-btn reentry-mode-btn-avnrt">房室结折返</button>
                        <button data-mode="wpw" class="reentry-mode-btn reentry-mode-btn-wpw">预激综合征</button>
                    </div>

                    <button id="reentry-stop-btn" class="reentry-stop-btn">停止演示</button>

                    <div class="reentry-footer">
                        <p>版权：广西医科大学第一附属医院心电诊断科 · 作者：秦超</p>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(win);
        this.windowEl = win;

        // 缓存 DOM 引用
        this.legendPanel = document.getElementById('reentry-legend-panel');
        this.coumelControls = document.getElementById('reentry-coumel-toggle-container');
        this.singleView = document.getElementById('reentry-single-view-container');
        this.splitView = document.getElementById('reentry-split-view-container');
        this.btnCoumel = document.getElementById('reentry-btn-coumel');
        this.mainCard = win.querySelector('.reentry-glass-card');

        // 初始化渲染器
        this.mainRenderer = this.createRenderer('reentry-single-view-container', 'main');
        this.leftRenderer = this.createRenderer('reentry-left-view-container', 'left');
        this.centerRenderer = this.createRenderer('reentry-center-view-container', 'center');
        this.rightRenderer = this.createRenderer('reentry-right-view-container', 'right');

        // 启用窗口拖动
        this.enableDrag(win);

        // 启用窗口调整大小
        this.enableResize(win);
    },

    /**
     * 绑定事件
     */
    bindEvents: function () {
        var self = this;
        var win = this.windowEl;

        // 关闭按钮
        win.querySelector('.reentry-close-btn').addEventListener('click', function () {
            self.hide();
        });

        // 停止按钮
        document.getElementById('reentry-stop-btn').addEventListener('click', function () {
            self.setMode('stop');
        });

        // 速度滑条
        document.getElementById('reentry-speed-slider').addEventListener('input', function () {
            self.updateSpeed(this.value);
        });

        // Coumel 开关
        this.btnCoumel.addEventListener('click', function () {
            self.toggleCoumel();
        });

        // 模式按钮
        win.querySelectorAll('.reentry-mode-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var mode = this.getAttribute('data-mode');
                self.setMode(mode);
            });
        });
    },

    /**
     * 更新速度
     */
    updateSpeed: function (val) {
        this.globalSpeed = parseFloat(val);
        document.getElementById('reentry-speed-display').innerText = this.globalSpeed.toFixed(1) + "x";
    },

    /**
     * 切换 Coumel 模式
     */
    toggleCoumel: function () {
        this.isCoumel = !this.isCoumel;
        if (this.isCoumel) {
            this.btnCoumel.classList.add('active');
            this.singleView.classList.add('reentry-view-hidden');
            this.singleView.classList.remove('reentry-view-visible');
            this.splitView.classList.add('reentry-view-visible');
            this.splitView.classList.remove('reentry-view-hidden');
            this.mainCard.classList.add('reentry-card-wide');
        } else {
            this.btnCoumel.classList.remove('active');
            this.singleView.classList.add('reentry-view-visible');
            this.singleView.classList.remove('reentry-view-hidden');
            this.splitView.classList.add('reentry-view-hidden');
            this.splitView.classList.remove('reentry-view-visible');
            this.mainCard.classList.remove('reentry-card-wide');
        }

        if (this.mode === 'reentry') {
            cancelAnimationFrame(this.animId);
            this.mainRenderer.reset();
            this.leftRenderer.reset();
            this.centerRenderer.reset();
            this.rightRenderer.reset();

            this.styleRendererForMode(this.mainRenderer, 'reentry');
            this.styleRendererForMode(this.leftRenderer, 'reentry');
            this.styleRendererForMode(this.centerRenderer, 'reentry');
            this.styleRendererForMode(this.rightRenderer, 'reentry');

            this.updateLegend(this.mode);
            var self = this;
            this.animId = requestAnimationFrame(function (ts) { self.loopCompositeReentry(ts); });
        }
    },

    /**
     * 为渲染器设置模式样式
     */
    styleRendererForMode: function (r, m) {
        r.reset();
        if (m === 'reentry') {
            r.bypassPath.classList.add('reentry-active-reentry');
        } else if (m === 'avnrt') {
            r.avNodeCircle.setAttribute('r', 16);
            r.avNodeCircle.classList.add('reentry-active-avnrt');
            r.dualPathVisual.style.opacity = 0.6;
        } else if (m === 'wpw') {
            r.bypassPath.classList.add('reentry-active-wpw');
        } else if (m === 'afib') {
            r.atriumRect.classList.add('reentry-active-afib-atrium');
        }
    },

    /**
     * 设置模式
     */
    setMode: function (newMode) {
        var self = this;
        cancelAnimationFrame(this.animId);
        this.mode = newMode;

        if (this.mode !== 'reentry') {
            this.isCoumel = false;
            this.btnCoumel.classList.remove('active');
            this.singleView.classList.add('reentry-view-visible');
            this.singleView.classList.remove('reentry-view-hidden');
            this.splitView.classList.add('reentry-view-hidden');
            this.splitView.classList.remove('reentry-view-visible');
            this.mainCard.classList.remove('reentry-card-wide');
        }

        this.coumelControls.classList.toggle('hidden', this.mode !== 'reentry');

        this.styleRendererForMode(this.mainRenderer, this.mode);
        if (this.mode === 'reentry') {
            this.styleRendererForMode(this.leftRenderer, this.mode);
            this.styleRendererForMode(this.centerRenderer, this.mode);
            this.styleRendererForMode(this.rightRenderer, this.mode);
        }

        this.updateButtonStates(this.mode);
        this.updateLegend(this.mode);

        if (this.mode === 'normal') this.animId = requestAnimationFrame(function (ts) { self.runLoop(ts, self.mainRenderer, self.loopNormal.bind(self)); });
        else if (this.mode === 'afib') this.animId = requestAnimationFrame(function (ts) { self.runLoop(ts, self.mainRenderer, self.loopAFib.bind(self)); });
        else if (this.mode === 'avnrt') this.animId = requestAnimationFrame(function (ts) { self.runLoop(ts, self.mainRenderer, self.loopAVNRT.bind(self)); });
        else if (this.mode === 'wpw') this.animId = requestAnimationFrame(function (ts) { self.runLoop(ts, self.mainRenderer, self.loopWPW.bind(self)); });
        else if (this.mode === 'at') this.animId = requestAnimationFrame(function (ts) { self.runLoop(ts, self.mainRenderer, self.loopAT.bind(self)); });
        else if (this.mode === 'reentry') this.animId = requestAnimationFrame(function (ts) { self.loopCompositeReentry(ts); });
    },

    /**
     * 更新按钮状态
     */
    updateButtonStates: function (activeMode) {
        var win = this.windowEl;
        win.querySelectorAll('.reentry-mode-btn').forEach(function (b) {
            b.classList.remove('reentry-mode-active');
        });
        var activeBtn = win.querySelector('.reentry-mode-btn[data-mode="' + activeMode + '"]');
        if (activeBtn) {
            activeBtn.classList.add('reentry-mode-active');
        }
    },

    /**
     * 更新说明面板
     */
    updateLegend: function (mode) {
        var html = '';
        if (mode === 'afib') {
            html = '<div class="reentry-legend-text"><strong class="reentry-text-violet">AFib (房颤):</strong> 心房f波混乱，房室结不规则滤过，导致心室律绝对不齐 (Irregularly Irregular)。</div>';
        } else if (mode === 'reentry') {
            if (this.isCoumel) {
                html = '<div class="reentry-legend-text reentry-legend-coumel"><strong class="reentry-text-red">Coumel 定律核心机制：</strong><br>旁路位于左侧时：<br>1. <strong class="reentry-text-blue">RBB阻滞 (对侧)：</strong> 冲动经LBB直接到达旁路，<span class="reentry-highlight-blue">TCL无明显延长</span>。<br>2. <strong class="reentry-text-red">LBB阻滞 (同侧)：</strong> 冲动需从RBB绕行跨越室间隔才能到达旁路，路径显著延长，<span class="reentry-highlight-red">TCL明显延长(&gt;35ms)</span>。</div>';
            } else {
                html = '<div class="reentry-legend-text"><strong class="reentry-text-orange">AVRT (房室折返):</strong> 信号经希氏束下传，经左侧旁路逆传形成大环路。点击上方按钮进入 <strong>Coumel定律验证</strong> 模式。</div>';
            }
        } else if (mode === 'normal') {
            html = '<div class="reentry-legend-text"><strong class="reentry-text-blue">正常窦性心律:</strong> 激动从窦房结发出，依次激动心房→房室结→希氏束→束支→浦肯野纤维→心室肌。</div>';
        } else if (mode === 'at') {
            html = '<div class="reentry-legend-text"><strong class="reentry-text-emerald">房性心动过速 (AT):</strong> 心房内异位起搏点快速发放冲动，通过房室结下传心室。</div>';
        } else if (mode === 'avnrt') {
            html = '<div class="reentry-legend-text"><strong class="reentry-text-lime">AVNRT (房室结折返):</strong> 房室结内存在快慢双径路，形成微折返环路。典型AVNRT: 慢径前传，快径逆传。</div>';
        } else if (mode === 'wpw') {
            html = '<div class="reentry-legend-text"><strong class="reentry-text-purple">WPW预激综合征:</strong> 存在房室旁路，部分心室提前激动形成Delta波，最终与正常传导融合。</div>';
        } else {
            html = '<div class="reentry-legend-placeholder"><p>请点击下方按钮选择演示模式</p></div>';
        }
        this.legendPanel.innerHTML = html;
    },

    // ==================== 动画循环 ====================

    runLoop: function (ts, renderer, logicFn) {
        var self = this;
        logicFn(ts, renderer);
        this.animId = requestAnimationFrame(function (t) { self.runLoop(t, renderer, logicFn); });
    },

    loopCompositeReentry: function (ts) {
        var self = this;
        if (!this.isCoumel) {
            this.loopReentryStandard(ts, this.mainRenderer);
        } else {
            this.loopReentryStandard(ts, this.leftRenderer);
            this.loopReentryRBB(ts, this.centerRenderer);
            this.loopReentryCoumel(ts, this.rightRenderer);
        }
        this.animId = requestAnimationFrame(function (t) { self.loopCompositeReentry(t); });
    },

    updateTime: function (ts, durationMs, renderer) {
        if (!renderer.lastTimestamp) renderer.lastTimestamp = ts;
        var dt = ts - renderer.lastTimestamp;
        renderer.lastTimestamp = ts;
        renderer.cycleProgress += (dt / durationMs) * this.globalSpeed;
        if (renderer.cycleProgress > 1) {
            renderer.cycleProgress %= 1;
            renderer.dots.forEach(function (d) { d.history.length = 0; });
        }
        return renderer.cycleProgress;
    },

    getBypassPoint: function (t) {
        var u = 1 - t;
        var tt = t * t;
        var uu = u * u;
        var uuu = uu * u;
        var ttt = tt * t;
        var x = uuu * 255 + 3 * uu * t * 290 + 3 * u * tt * 290 + ttt * 255;
        var y = uuu * 220 + 3 * uu * t * 190 + 3 * u * tt * 100 + ttt * 70;
        return { x: x, y: y };
    },

    // A. 标准 AVRT
    loopReentryStandard: function (ts, r) {
        var p = this.updateTime(ts, 600, r);
        var color = this.COLORS.REENTRY;

        var x1 = 170, y1 = 148, vis1 = true;
        var x2 = 170, y2 = 148, vis2 = true;
        var x3 = 255, y3 = 220, vis3 = false;

        if (p < 0.15) {
            var t = p / 0.15; y1 = 148 + (190 - 148) * t; x2 = x1; y2 = y1;
            r.hisSystem.classList.add('reentry-active');
        } else if (p < 0.35) {
            var t = (p - 0.15) / 0.2;
            x1 = 170 - (40 * t); y1 = 190 + (60 * t);
            x2 = 170 + (40 * t); y2 = 190 + (60 * t);
            if (t > 0.5) r.ventriclePath.classList.add('reentry-active-reentry');
        } else {
            vis1 = false; vis2 = false;
            r.hisSystem.classList.remove('reentry-active');
        }

        if (p > 0.35 && p < 0.50) {
            r.ventriclePath.classList.remove('reentry-active-reentry');
            vis3 = true;
            var t = (p - 0.35) / 0.15;
            x3 = 210 + (255 - 210) * t;
            y3 = 250 + (220 - 250) * t;
        } else if (p >= 0.50 && p < 0.75) {
            vis3 = true;
            var t = (p - 0.50) / 0.25;
            var pos = this.getBypassPoint(t);
            x3 = pos.x; y3 = pos.y;
        } else if (p >= 0.75) {
            vis3 = true;
            var t = (p - 0.75) / 0.25;
            var u = 1 - t;
            x3 = u * u * 255 + 2 * u * t * 210 + t * t * 170;
            y3 = u * u * 70 + 2 * u * t * 30 + t * t * 148;
            r.atriumRect.classList.add('reentry-active-reentry');
        }
        if (p > 0.98) r.atriumRect.classList.remove('reentry-active-reentry');

        r.updateSystem(0, x1, y1, vis1, false, color);
        r.updateSystem(1, x2, y2, vis2, false, color);
        r.updateSystem(2, x3, y3, vis3, false, color);
    },

    // B. RBB 阻滞
    loopReentryRBB: function (ts, r) {
        var p = this.updateTime(ts, 610, r);
        var color = this.COLORS.REENTRY;

        var x1 = 170, y1 = 148, vis1 = false;
        var x2 = 170, y2 = 148, vis2 = false;
        var x3 = 255, y3 = 220, vis3 = false;

        if (p < 0.15) {
            var t = p / 0.15; y1 = 148 + (190 - 148) * t; x2 = x1; y2 = y1;
            vis1 = true; vis2 = true;
            r.hisSystem.classList.add('reentry-active');
        } else {
            r.hisSystem.classList.remove('reentry-active');
            if (p < 0.35) {
                vis2 = true;
                var t = (p - 0.15) / 0.2;
                x2 = 170 + (40 * t); y2 = 190 + (60 * t);
                if (t > 0.5) r.ventriclePath.classList.add('reentry-active-reentry');
            }
            if (p < 0.85) {
                vis1 = true;
                var tSlow = (p - 0.15) / 0.75;
                x1 = 170 - (40 * tSlow) + Math.sin(tSlow * 60) * 5;
                y1 = 190 + (60 * tSlow);
            }
        }

        if (p > 0.35 && p < 0.50) {
            r.ventriclePath.classList.remove('reentry-active-reentry');
            vis3 = true;
            var t = (p - 0.35) / 0.15;
            x3 = 210 + (255 - 210) * t; y3 = 250 + (220 - 250) * t;
        } else if (p >= 0.50 && p < 0.75) {
            vis3 = true;
            var t = (p - 0.50) / 0.25;
            var pos = this.getBypassPoint(t);
            x3 = pos.x; y3 = pos.y;
        } else if (p >= 0.75) {
            vis3 = true;
            var t = (p - 0.75) / 0.25;
            var u = 1 - t;
            x3 = u * u * 255 + 2 * u * t * 210 + t * t * 170;
            y3 = u * u * 70 + 2 * u * t * 30 + t * t * 148;
            r.atriumRect.classList.add('reentry-active-reentry');
        }
        if (p > 0.98) r.atriumRect.classList.remove('reentry-active-reentry');

        r.updateSystem(0, x1, y1, vis1, false, color);
        r.updateSystem(1, x2, y2, vis2, false, color);
        r.updateSystem(2, x3, y3, vis3, false, color);
    },

    // C. LBB 阻滞 (Coumel)
    loopReentryCoumel: function (ts, r) {
        var p = this.updateTime(ts, 900, r);
        var color = this.COLORS.REENTRY;

        var x1 = 170, y1 = 148, vis1 = false;
        var x2 = 170, y2 = 148, vis2 = false;
        var x3 = 255, y3 = 220, vis3 = false;

        if (p < 0.15) {
            var t = p / 0.15; y1 = 148 + (190 - 148) * t; x2 = x1; y2 = y1;
            vis1 = true; vis2 = true;
            r.hisSystem.classList.add('reentry-active');
        } else {
            r.hisSystem.classList.remove('reentry-active');
            if (p < 0.45) {
                vis1 = true;
                var t = (p - 0.15) / 0.3;
                x1 = 170 - (40 * t); y1 = 190 + (60 * t);
                if (t > 0.3) r.ventriclePath.classList.add('reentry-active-reentry');
            }
            if (p < 0.95) {
                vis2 = true;
                var tSlow = (p - 0.15) / 0.8;
                x2 = 170 + (40 * tSlow) + Math.sin(tSlow * 60) * 5;
                y2 = 190 + (60 * tSlow);
            }
        }

        if (p > 0.45 && p < 0.70) {
            vis3 = true;
            var t = (p - 0.45) / 0.25;
            var u = 1 - t;
            x3 = u * u * 130 + 2 * u * t * 190 + t * t * 255;
            y3 = u * u * 250 + 2 * u * t * 260 + t * t * 220;
        } else if (p >= 0.70 && p < 0.87) {
            vis3 = true;
            r.ventriclePath.classList.remove('reentry-active-reentry');
            var t = (p - 0.70) / 0.17;
            var pos = this.getBypassPoint(t);
            x3 = pos.x; y3 = pos.y;
        } else if (p >= 0.87) {
            vis3 = true;
            var t = (p - 0.87) / 0.13;
            var u = 1 - t;
            x3 = u * u * 255 + 2 * u * t * 210 + t * t * 170;
            y3 = u * u * 70 + 2 * u * t * 30 + t * t * 148;
            r.atriumRect.classList.add('reentry-active-reentry');
        }
        if (p > 0.98) r.atriumRect.classList.remove('reentry-active-reentry');

        r.updateSystem(0, x1, y1, vis1, false, color);
        r.updateSystem(1, x2, y2, vis2, false, color);
        r.updateSystem(2, x3, y3, vis3, false, color);
    },

    // 正常心律
    loopNormal: function (ts, r) {
        var p = this.updateTime(ts, 1200, r);
        var color = this.COLORS.NORMAL;
        var x1 = 170, y1 = 75, vis1 = true;
        var x2 = 170, y2 = 75, vis2 = true, shadow2 = true;

        if (p < 0.15) {
            var t = p / 0.15; y1 = 75 + (148 - 75) * t; x2 = x1; y2 = y1;
            r.atriumRect.classList.toggle('reentry-active', t < 0.8);
        } else if (p < 0.4) {
            y1 = 148; x2 = x1; y2 = y1;
        } else if (p < 0.48) {
            var t = (p - 0.4) / 0.08; y1 = 148 + (190 - 148) * t; x2 = x1; y2 = y1; r.hisSystem.classList.add('reentry-active');
        } else if (p < 0.7) {
            var t = (p - 0.48) / 0.22;
            x1 = 170 - (40 * t); y1 = 190 + (60 * t); shadow2 = false; x2 = 170 + (40 * t); y2 = 190 + (60 * t);
            if (t > 0.2 && t < 0.8) r.ventriclePath.classList.add('reentry-active');
        } else {
            vis1 = false; vis2 = false; shadow2 = false;
            r.hisSystem.classList.remove('reentry-active'); r.ventriclePath.classList.remove('reentry-active');
        }
        r.updateSystem(0, x1, y1, vis1, false, color);
        r.updateSystem(1, x2, y2, vis2, shadow2, color);
    },

    // 房颤
    loopAFib: function (ts, r) {
        if (!r.lastTimestamp) r.lastTimestamp = ts;
        if (!r.afibLastBeatTime) r.afibLastBeatTime = ts;
        r.lastTimestamp = ts;
        var color = this.COLORS.AFIB;

        var x5 = 170, y5 = 75, vis5 = true;
        if (Math.random() > 0.1) {
            x5 = 105 + Math.random() * 130; y5 = 40 + Math.random() * 65;
        } else { vis5 = false; }

        var timeSinceLastBeat = (ts - r.afibLastBeatTime) * this.globalSpeed;
        if (timeSinceLastBeat > r.afibRRInterval) {
            r.afibLastBeatTime = ts;
            r.afibRRInterval = 450 + Math.random() * 500;
        }

        var p_beat = timeSinceLastBeat / 400;
        var x1 = 170, y1 = 148, vis1 = false;
        var x2 = 170, y2 = 148, vis2 = false; var shadow2 = false;

        if (p_beat < 1.0) {
            vis1 = true; vis2 = true; shadow2 = true;
            if (p_beat < 0.2) {
                var t = p_beat / 0.2; y1 = 148 + (190 - 148) * t; x2 = x1; y2 = y1;
                r.hisSystem.classList.add('reentry-active');
            } else if (p_beat < 0.6) {
                var t = (p_beat - 0.2) / 0.4;
                x1 = 170 - (40 * t); y1 = 190 + (60 * t); shadow2 = false; x2 = 170 + (40 * t); y2 = 190 + (60 * t);
                if (t > 0.2) r.ventriclePath.classList.add('reentry-active-afib-ventricle');
            } else {
                vis1 = false; vis2 = false;
                r.ventriclePath.classList.remove('reentry-active-afib-ventricle'); r.hisSystem.classList.remove('reentry-active');
            }
        } else {
            r.ventriclePath.classList.remove('reentry-active-afib-ventricle'); r.hisSystem.classList.remove('reentry-active');
        }

        r.updateSystem(0, x1, y1, vis1, false, color);
        r.updateSystem(1, x2, y2, vis2, shadow2, color);
        r.updateSystem(4, x5, y5, vis5, false, color);
    },

    // AVNRT
    loopAVNRT: function (ts, r) {
        var p = this.updateTime(ts, 450, r);
        var color = this.COLORS.AVNRT;
        var angle = p * Math.PI * 2;
        var x1 = 170 + Math.cos(angle) * 12; var y1 = 148 + Math.sin(angle) * 10;
        var x2 = 170, y2 = 148, vis2 = true;
        var x4 = 170, y4 = 148, vis4 = true, shadow4 = true;
        var x3 = 170, y3 = 148, vis3 = true;

        if (p < 0.25) { var t = p / 0.25; y2 = 148 + (190 - 148) * t; x4 = x2; y4 = y2; shadow4 = true; }
        else if (p < 0.5) {
            var t = (p - 0.25) / 0.25; x2 = 170 + (40 * t); y2 = 190 + (60 * t); shadow4 = false; x4 = 170 - (40 * t); y4 = 190 + (60 * t);
        } else { vis2 = false; vis4 = false; shadow4 = false; }

        if (p < 0.4) { var t = p / 0.4; y3 = 148 - (148 - 75) * t; } else { vis3 = false; }

        if (p > 0.1 && p < 0.4) {
            r.ventriclePath.classList.add('reentry-active-avnrt'); r.atriumRect.classList.add('reentry-active-avnrt'); r.hisSystem.classList.add('reentry-active');
        } else {
            r.ventriclePath.classList.remove('reentry-active-avnrt'); r.atriumRect.classList.remove('reentry-active-avnrt'); r.hisSystem.classList.remove('reentry-active');
        }
        r.updateSystem(0, x1, y1, true, false, color);
        r.updateSystem(1, x2, y2, vis2, false, color);
        r.updateSystem(2, x3, y3, vis3, false, color);
        r.updateSystem(3, x4, y4, vis4, shadow4, color);
    },

    // WPW 预激
    loopWPW: function (ts, r) {
        var p = this.updateTime(ts, 1200, r);
        var color = this.COLORS.WPW;
        r.atriumRect.classList.toggle('reentry-active-wpw', p < 0.15);

        var x1 = 170, y1 = 75, vis1 = true;
        var x2 = 170, y2 = 75, vis2 = true, shadow2 = true;
        if (p < 0.15) { var t = p / 0.15; y1 = 75 + (148 - 75) * t; x2 = x1; y2 = y1; }
        else if (p < 0.35) { y1 = 148; x2 = x1; y2 = y1; }
        else if (p < 0.42) {
            var t = (p - 0.35) / 0.07; y1 = 148 + (190 - 148) * t; r.hisSystem.classList.add('reentry-active'); x2 = x1; y2 = y1; vis2 = true; shadow2 = true;
        } else if (p < 0.5) {
            var t = (p - 0.42) / 0.08; x1 = 170 - (40 * t); y1 = 190 + (60 * t); shadow2 = false; x2 = 170 + (40 * t); y2 = 190 + (60 * t);
            if (t > 0.2) { r.ventriclePath.classList.remove('reentry-active-wpw'); r.ventriclePath.classList.add('reentry-active-fusion'); r.ventriclePath.setAttribute('fill', 'url(#reentry-grad-active-fusion-' + r.uid + ')'); }
        } else { vis1 = false; vis2 = false; shadow2 = false; r.hisSystem.classList.remove('reentry-active'); }

        var x3 = 170, y3 = 75, vis3 = true;
        if (p < 0.15) { var t = p / 0.15; x3 = 170 + (255 - 170) * t; y3 = 75 + (70 - 75) * t; }
        else if (p < 0.3) {
            var t = (p - 0.15) / 0.15;
            var u = 1 - t; var tt = t * t; var uu = u * u; var uuu = uu * u; var ttt = tt * t;
            x3 = uuu * 255 + 3 * uu * t * 290 + 3 * u * tt * 290 + ttt * 255; y3 = uuu * 70 + 3 * uu * t * 100 + 3 * u * tt * 190 + ttt * 220;
            if (t > 0.6) r.ventriclePath.classList.add('reentry-active-wpw');
        } else { vis3 = false; }

        if (p > 0.7) { r.ventriclePath.classList.remove('reentry-active-fusion', 'reentry-active-wpw'); r.ventriclePath.setAttribute('fill', 'url(#reentry-grad-muscle-' + r.uid + ')'); }
        r.updateSystem(0, x1, y1, vis1, false, this.COLORS.NORMAL);
        r.updateSystem(1, x2, y2, vis2, shadow2, this.COLORS.NORMAL);
        r.updateSystem(2, x3, y3, vis3, false, color);
    },

    // 房性心动过速
    loopAT: function (ts, r) {
        var p = this.updateTime(ts, 500, r);
        var color = this.COLORS.AT;
        var angle = p * Math.PI * 2;
        var x5 = 170 + Math.cos(angle) * 35; var y5 = 75 + Math.sin(angle) * 22;

        var x1 = 170, y1 = 75, vis1 = true;
        var x2 = 170, y2 = 75, vis2 = true, shadow2 = true;
        if (p < 0.2) {
            var t = p / 0.2; x1 = 170; y1 = 85 + (148 - 85) * t; x2 = x1; y2 = y1; r.atriumRect.classList.add('reentry-active-at');
        } else if (p < 0.4) { y1 = 148; x2 = x1; y2 = y1; }
        else if (p < 0.5) {
            var t = (p - 0.4) / 0.1; y1 = 148 + (190 - 148) * t; x2 = x1; y2 = y1; r.hisSystem.classList.add('reentry-active');
        } else if (p < 0.8) {
            var t = (p - 0.5) / 0.3;
            x1 = 170 - (40 * t); y1 = 190 + (60 * t); shadow2 = false; x2 = 170 + (40 * t); y2 = 190 + (60 * t);
            if (t > 0.2) r.ventriclePath.classList.add('reentry-active');
        } else {
            vis1 = false; vis2 = false; shadow2 = false;
            r.atriumRect.classList.remove('reentry-active-at'); r.hisSystem.classList.remove('reentry-active'); r.ventriclePath.classList.remove('reentry-active');
        }
        r.updateSystem(0, x1, y1, vis1, false, color);
        r.updateSystem(1, x2, y2, vis2, shadow2, color);
        r.updateSystem(4, x5, y5, true, false, color);
    },

    /**
     * 显示窗口
     */
    show: function () {
        this.windowEl.classList.remove('hidden');
        this.isVisible = true;
        // 重置渲染器状态确保正常工作
        if (this.mainRenderer) {
            this.mainRenderer.reset();
            this.mainRenderer.lastTimestamp = 0;
        }
        if (this.leftRenderer) {
            this.leftRenderer.reset();
            this.leftRenderer.lastTimestamp = 0;
        }
        if (this.centerRenderer) {
            this.centerRenderer.reset();
            this.centerRenderer.lastTimestamp = 0;
        }
        if (this.rightRenderer) {
            this.rightRenderer.reset();
            this.rightRenderer.lastTimestamp = 0;
        }
        // 重置到初始状态
        this.mode = 'stop';
        this.isCoumel = false;
        this.btnCoumel.classList.remove('active');
        this.singleView.classList.add('reentry-view-visible');
        this.singleView.classList.remove('reentry-view-hidden');
        this.splitView.classList.add('reentry-view-hidden');
        this.splitView.classList.remove('reentry-view-visible');
        this.mainCard.classList.remove('reentry-card-wide');
        this.coumelControls.classList.add('hidden');
        this.updateLegend('stop');
        this.updateButtonStates('stop');
    },

    /**
     * 隐藏窗口
     */
    hide: function () {
        // 停止动画
        if (this.animId) {
            cancelAnimationFrame(this.animId);
            this.animId = null;
        }
        this.mode = 'stop';
        this.windowEl.classList.add('hidden');
        this.isVisible = false;
    },

    /**
     * 切换显示状态
     */
    toggle: function () {
        if (this.isVisible) {
            this.hide();
        } else {
            this.show();
        }
    },

    /**
     * 启用窗口拖动
     */
    enableDrag: function (win) {
        var titlebar = win.querySelector('.reentry-titlebar');
        var isDragging = false;
        var offsetX = 0, offsetY = 0;

        titlebar.addEventListener('mousedown', function (e) {
            if (e.target.classList.contains('reentry-close-btn')) return;
            isDragging = true;
            offsetX = e.clientX - win.offsetLeft;
            offsetY = e.clientY - win.offsetTop;
            titlebar.style.cursor = 'grabbing';
        });

        document.addEventListener('mousemove', function (e) {
            if (!isDragging) return;
            win.style.left = (e.clientX - offsetX) + 'px';
            win.style.top = (e.clientY - offsetY) + 'px';
            win.style.right = 'auto';
        });

        document.addEventListener('mouseup', function () {
            isDragging = false;
            titlebar.style.cursor = 'grab';
        });
    },

    /**
     * 启用窗口调整大小
     */
    enableResize: function (win) {
        var self = this;
        var card = win.querySelector('.reentry-glass-card');
        var isResizing = false;
        var startX, startY, startWidth, startHeight;

        // 创建调整大小手柄
        var resizeHandle = document.createElement('div');
        resizeHandle.className = 'reentry-resize-handle';
        card.appendChild(resizeHandle);

        resizeHandle.addEventListener('mousedown', function (e) {
            e.preventDefault();
            e.stopPropagation();
            isResizing = true;
            startX = e.clientX;
            startY = e.clientY;
            startWidth = card.offsetWidth;
            startHeight = card.offsetHeight;
            document.body.style.cursor = 'se-resize';
            document.body.style.userSelect = 'none';
        });

        document.addEventListener('mousemove', function (e) {
            if (!isResizing) return;
            var newWidth = startWidth + (e.clientX - startX);
            var newHeight = startHeight + (e.clientY - startY);
            // 最小尺寸限制
            newWidth = Math.max(400, Math.min(newWidth, window.innerWidth - 40));
            newHeight = Math.max(400, Math.min(newHeight, window.innerHeight - 40));
            card.style.width = newWidth + 'px';
            card.style.height = newHeight + 'px';
        });

        document.addEventListener('mouseup', function () {
            if (isResizing) {
                isResizing = false;
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
            }
        });
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ReentryTool;
} else {
    window.ReentryTool = ReentryTool;
}
