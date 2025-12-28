/**
 * SMART-WPW 旁道定位工具模块
 * 基于12导联ECG的分步式精确定位算法
 * 
 * 功能：通过 V1、V3 极性和下壁导联负向波计数，定位至12个时钟面靶点
 */

var WPWTool = {
    // 状态
    v1Pol: null,
    v3Pol: null,
    isVisible: false,

    // DOM 元素引用
    windowEl: null,
    step1El: null,
    step2El: null,
    step3El: null,
    resultEl: null,
    clockHandEl: null,

    /**
     * 初始化 WPW 工具
     */
    init: function () {
        this.createWindow();
        this.bindEvents();
    },

    /**
     * 创建浮动窗口
     */
    createWindow: function () {
        var self = this;

        // 创建主窗口
        var win = document.createElement('div');
        win.id = 'wpw-window';
        win.className = 'wpw-window hidden';
        win.innerHTML = `
            <div class="wpw-titlebar">
                <span class="wpw-title">SMART-WPW 旁道定位工具</span>
                <button class="wpw-close-btn" title="关闭">×</button>
            </div>
            <div class="wpw-content">
                <div class="wpw-info-box">
                    该算法将旁道定位至12个"时钟面"靶点。左侧旁道通常需两步决策，右侧旁道需三步决策。
                </div>

                <!-- Step 1: V1 -->
                <div id="wpw-step1" class="wpw-step active">
                    <div class="wpw-step-header">
                        <span class="wpw-step-badge">Step 1</span>
                        <span class="wpw-step-title">V1 导联极性评估</span>
                    </div>
                    <p class="wpw-instruction">
                        观察 V1 导联 Delta 波的极性，用于区分旁道位于左侧 (MV) 还是右侧 (TV)。
                    </p>
                    <div class="wpw-btn-grid">
                        <button data-action="v1" data-value="pos">
                            <span>Positive (+)</span>
                            <span class="wpw-hint">提示左侧旁道 (MV)<br>二尖瓣环</span>
                        </button>
                        <button data-action="v1" data-value="neg">
                            <span>Negative (-)</span>
                            <span class="wpw-hint">提示右侧旁道 (TV)<br>常见 qS (间隔) 或 rS (游离壁)</span>
                        </button>
                    </div>
                </div>

                <!-- Step 2: V3 (Conditional) -->
                <div id="wpw-step2" class="wpw-step">
                    <div class="wpw-step-header">
                        <span class="wpw-step-badge">Step 2</span>
                        <span class="wpw-step-title">V3 导联极性评估</span>
                    </div>
                    <p class="wpw-instruction">
                        在右侧旁道 (V1负向) 基础上，进一步区分间隔与侧壁位置。
                    </p>
                    <div class="wpw-btn-grid">
                        <button data-action="v3" data-value="pos">
                            <span>Positive (R波)</span>
                            <span class="wpw-hint">提示间隔旁道 (Septal)<br>突出正向波</span>
                        </button>
                        <button data-action="v3" data-value="neg">
                            <span>Negative (S/rS)</span>
                            <span class="wpw-hint">提示游离壁旁道 (Free Wall)<br>突出负向波或 rS</span>
                        </button>
                    </div>
                </div>

                <!-- Step 3: Inferior Leads -->
                <div id="wpw-step3" class="wpw-step">
                    <div class="wpw-step-header">
                        <span class="wpw-step-badge">Step 3</span>
                        <span class="wpw-step-title">下壁导联极性评估</span>
                    </div>
                    <p class="wpw-instruction">
                        统计 <strong>II, III, aVF</strong> 中 Delta 波为 <span style="color:#e53e3e;font-weight:bold;">负向</span> 的数量。
                        <br><span style="font-size:0.85em; color:#718096;">*原则：负向波越多越靠后 (Posterior)，正向波越多越靠前 (Anterior)。</span>
                    </p>
                    <div class="wpw-btn-grid wpw-btn-grid-4">
                        <button data-action="calc" data-value="0">
                            <span>0 个</span>
                            <span class="wpw-hint">最靠前</span>
                        </button>
                        <button data-action="calc" data-value="1">
                            <span>1 个</span>
                        </button>
                        <button data-action="calc" data-value="2">
                            <span>2 个</span>
                        </button>
                        <button data-action="calc" data-value="3">
                            <span>3 个</span>
                            <span class="wpw-hint">最靠后</span>
                        </button>
                    </div>
                </div>

                <!-- Result Display -->
                <div id="wpw-result" class="wpw-result">
                    <div class="wpw-res-label">预测定位 (12靶点时钟面)</div>
                    <div id="wpw-res-region" class="wpw-res-region-badge">--</div>
                    <h2 class="wpw-res-value" id="wpw-res-code">--</h2>
                    <p class="wpw-res-desc" id="wpw-res-desc">--</p>

                    <!-- Clock Visual -->
                    <div class="wpw-clock-wrapper">
                        <div class="wpw-clock-face"></div>
                        <div class="wpw-clock-indicators" id="wpw-clock-indicators"></div>
                        <div class="wpw-clock-hand" id="wpw-clock-hand"></div>
                        <div class="wpw-clock-center-cap"></div>
                    </div>

                    <p style="font-size: 0.8rem; color: #a0aec0; margin-top: 0;">
                        箭头指示旁道在瓣环上的时钟方位
                    </p>

                    <button class="wpw-btn-reset" id="wpw-reset-btn">重置 / 新病例</button>
                </div>
            </div>
        `;

        document.body.appendChild(win);
        this.windowEl = win;

        // 缓存 DOM 引用
        this.step1El = document.getElementById('wpw-step1');
        this.step2El = document.getElementById('wpw-step2');
        this.step3El = document.getElementById('wpw-step3');
        this.resultEl = document.getElementById('wpw-result');
        this.clockHandEl = document.getElementById('wpw-clock-hand');

        // 初始化时钟表盘
        this.initClockFace();

        // 启用窗口拖动
        this.enableDrag(win);
    },

    /**
     * 初始化时钟表盘
     */
    initClockFace: function () {
        var container = document.getElementById('wpw-clock-indicators');
        var radiusTick = 95;
        var radiusNum = 72;
        var html = '';

        for (var i = 1; i <= 12; i++) {
            var angle = i * 30;
            var isMajor = (i % 3 === 0);
            var tickClass = isMajor ? 'wpw-c-tick major' : 'wpw-c-tick';
            html += '<div class="' + tickClass + '" style="transform: translate(-50%, -50%) rotate(' + angle + 'deg) translateY(-' + radiusTick + 'px)"></div>';
            var numClass = isMajor ? 'wpw-c-num major' : 'wpw-c-num';
            html += '<div class="' + numClass + '" style="transform: translate(-50%, -50%) rotate(' + angle + 'deg) translateY(-' + radiusNum + 'px) rotate(-' + angle + 'deg)">' + i + '</div>';
        }
        container.innerHTML = html;
    },

    /**
     * 绑定事件
     */
    bindEvents: function () {
        var self = this;
        var win = this.windowEl;

        // 关闭按钮
        win.querySelector('.wpw-close-btn').addEventListener('click', function () {
            self.hide();
        });

        // 重置按钮
        document.getElementById('wpw-reset-btn').addEventListener('click', function () {
            self.reset();
        });

        // 所有步骤按钮
        win.querySelectorAll('button[data-action]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var action = this.getAttribute('data-action');
                var value = this.getAttribute('data-value');
                self.handleAction(action, value, this);
            });
        });
    },

    /**
     * 处理按钮点击
     */
    handleAction: function (action, value, btn) {
        var self = this;

        if (action === 'v1') {
            this.v1Pol = value;
            this.clearSelections(this.step1El);
            btn.classList.add('selected');

            // 隐藏后续步骤
            this.step2El.classList.remove('active');
            this.step3El.classList.remove('active');
            this.resultEl.style.display = 'none';
            this.clearSelections(this.step2El);
            this.clearSelections(this.step3El);

            if (value === 'pos') {
                // 左侧旁道：跳过 Step2，直接到 Step3
                setTimeout(function () { self.step3El.classList.add('active'); }, 10);
            } else {
                // 右侧旁道：显示 Step2
                setTimeout(function () { self.step2El.classList.add('active'); }, 10);
            }
        } else if (action === 'v3') {
            this.v3Pol = value;
            this.clearSelections(this.step2El);
            btn.classList.add('selected');
            this.resultEl.style.display = 'none';
            setTimeout(function () { self.step3El.classList.add('active'); }, 10);
            this.clearSelections(this.step3El);
        } else if (action === 'calc') {
            this.clearSelections(this.step3El);
            btn.classList.add('selected');
            this.calculate(parseInt(value));
        }
    },

    /**
     * 计算并显示结果
     */
    calculate: function (negCount) {
        var code = '';
        var desc = '';
        var angle = 0;
        var resRegionEl = document.getElementById('wpw-res-region');
        var resCodeEl = document.getElementById('wpw-res-code');
        var resDescEl = document.getElementById('wpw-res-desc');

        if (this.v1Pol === 'pos') {
            // 二尖瓣环 (Left Sided)
            resRegionEl.textContent = '二尖瓣环 (Left / MV)';
            resRegionEl.className = 'wpw-res-region-badge wpw-mitral-badge';

            switch (negCount) {
                case 0: code = 'L'; desc = 'Lateral (侧壁) - 1~3点'; angle = 60; break;
                case 1: code = 'HPL'; desc = 'High Posterolateral (高后侧壁) - 4点'; angle = 120; break;
                case 2: code = 'LPL'; desc = 'Low Posterolateral (低后侧壁) - 5点'; angle = 150; break;
                case 3: code = 'P & PS'; desc = 'Posterior/Septal (后壁/后间隔) - 6~7点'; angle = 195; break;
            }
        } else {
            // 三尖瓣环 (Right Sided)
            if (this.v3Pol === 'neg') {
                // FREE WALL
                resRegionEl.textContent = '三尖瓣环 - 游离壁 (Right Free Wall)';
                resRegionEl.className = 'wpw-res-region-badge wpw-tricuspid-free-badge';

                switch (negCount) {
                    case 0: code = 'A'; desc = 'Anterior (前壁) - 11~12点'; angle = 345; break;
                    case 1: code = 'LA'; desc = 'Lateral Anterior (前侧壁) - 9~10点'; angle = 285; break;
                    case 2: code = 'LP'; desc = 'Lateral Posterior (后侧壁) - 8点'; angle = 240; break;
                    case 3: code = 'P'; desc = 'Posterior (后壁) - 6~7点'; angle = 195; break;
                }
            } else {
                // SEPTAL
                resRegionEl.textContent = '三尖瓣环 - 间隔部 (Right Septal)';
                resRegionEl.className = 'wpw-res-region-badge wpw-tricuspid-septal-badge';

                switch (negCount) {
                    case 0: code = 'AS'; desc = 'Anteroseptal (前间隔) - 1~2点'; angle = 45; break;
                    case 1: code = 'MS'; desc = 'Midseptal (中间隔) - 3点'; angle = 90; break;
                    case 2: code = 'MSP'; desc = 'Midseptal Posterior (后中间隔) - 4点'; angle = 120; break;
                    case 3: code = 'PS'; desc = 'Posteroseptal (后间隔) - 5点'; angle = 150; break;
                }
            }
        }

        resCodeEl.textContent = code;
        resDescEl.textContent = desc;
        this.resultEl.style.display = 'block';

        // 动画时钟指针
        var hand = this.clockHandEl;
        hand.style.transition = 'none';
        hand.style.transform = 'translateX(-50%) rotate(0deg)';
        void hand.offsetWidth; // Force reflow
        var self = this;
        setTimeout(function () {
            hand.style.transition = 'transform 1.2s cubic-bezier(0.2, 0.8, 0.2, 1.1)';
            hand.style.transform = 'translateX(-50%) rotate(' + angle + 'deg)';
        }, 50);

        // 滚动到结果
        this.resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },

    /**
     * 清除步骤内的按钮选中状态
     */
    clearSelections: function (stepEl) {
        stepEl.querySelectorAll('button').forEach(function (b) {
            b.classList.remove('selected');
        });
    },

    /**
     * 重置所有状态
     */
    reset: function () {
        this.v1Pol = null;
        this.v3Pol = null;
        this.clearSelections(this.step1El);
        this.clearSelections(this.step2El);
        this.clearSelections(this.step3El);
        this.step2El.classList.remove('active');
        this.step3El.classList.remove('active');
        this.resultEl.style.display = 'none';
        this.clockHandEl.style.transition = 'none';
        this.clockHandEl.style.transform = 'translateX(-50%) rotate(0deg)';
        this.windowEl.querySelector('.wpw-content').scrollTop = 0;
    },

    /**
     * 显示窗口
     */
    show: function () {
        this.windowEl.classList.remove('hidden');
        this.isVisible = true;
    },

    /**
     * 隐藏窗口
     */
    hide: function () {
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
        var titlebar = win.querySelector('.wpw-titlebar');
        var isDragging = false;
        var offsetX = 0, offsetY = 0;

        titlebar.addEventListener('mousedown', function (e) {
            if (e.target.classList.contains('wpw-close-btn')) return;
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
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WPWTool;
} else {
    window.WPWTool = WPWTool;
}
