/**
 * ECGViewer - 3D电轴向量系统模块
 * 使用Three.js实现心电向量3D可视化
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.VectorSystem = {
    // 状态
    isInitialized: false,
    isWindowOpen: false,

    // Three.js对象
    camera: null,
    scene: null,
    renderer: null,
    labelRenderer: null,
    controls: null,
    extraLeadsGroup: null,
    standardChestGroup: null,
    leadGroups: [],
    animationId: null,

    // 颜色配置 - 按导联类型分组的基础色
    COLORS: {
        limb: 0x1976d2,      // 肢体导联基础色（蓝）
        chest: 0x00897b,     // 胸导联基础色（青）
        right: 0x7b1fa2,     // 右胸导联（紫）
        post: 0xc62828,      // 后壁导联（红）
        bg: 0xd1d5db,        // 中浅灰色背景
        grid: 0xffffff       // 纯白色网格
    },

    // 国际标准导联颜色 (IEC)
    LEAD_COLORS: {
        // 肢体导联颜色 (基于电极位置)
        'I': 0xFFEA00,       // 明黄色 (LA-RA)
        'II': 0x228B22,      // 绿色 (LL-RA)
        'III': 0x228B22,     // 绿色 (LL-LA)
        'aVR': 0xFF0000,     // 红色 (RA)
        'aVL': 0xFFEA00,     // 明黄色 (LA)
        'aVF': 0x333333,     // 黑色 (LL)
        // 胸导联颜色 (标准电极色)
        'V1': 0xFF0000,      // 红色
        'V2': 0xFFEA00,      // 明黄色
        'V3': 0x228B22,      // 绿色
        'V4': 0x8B4513,      // 棕色
        'V5': 0x333333,      // 黑色
        'V6': 0x9932CC,      // 紫色
        // 右胸导联
        'V3R': 0x7b1fa2,     // 紫色
        'V4R': 0x7b1fa2,
        'V5R': 0x7b1fa2,
        // 后壁导联
        'V7': 0xc62828,      // 红色
        'V8': 0xc62828,
        'V9': 0xc62828
    },

    // 导联CSS类名映射
    LEAD_CLASS: {
        'I': 'lead-yellow', 'II': 'lead-green', 'III': 'lead-green',
        'aVR': 'lead-red', 'aVL': 'lead-yellow', 'aVF': 'lead-black',
        'V1': 'lead-red', 'V2': 'lead-yellow', 'V3': 'lead-green',
        'V4': 'lead-brown', 'V5': 'lead-black', 'V6': 'lead-purple',
        'V3R': 'lead-purple', 'V4R': 'lead-purple', 'V5R': 'lead-purple',
        'V7': 'lead-red', 'V8': 'lead-red', 'V9': 'lead-red'
    },

    // 肢体导联配置
    LIMB_LEADS: [
        { name: 'I', angle: 0, desc: '高侧壁' },
        { name: 'II', angle: 60, desc: '下壁' },
        { name: 'III', angle: 120, desc: '下壁' },
        { name: 'aVR', angle: -150, desc: '右室流出道' },
        { name: 'aVL', angle: -30, desc: '高侧壁' },
        { name: 'aVF', angle: 90, desc: '下壁' }
    ],

    // 胸导联配置
    CHEST_LEADS: [
        { name: 'V1', rad: null, desc: '右室/间隔', type: 'chest' },
        { name: 'V2', rad: null, desc: '间隔', type: 'chest' },
        { name: 'V3', rad: null, desc: '前壁', type: 'chest' },
        { name: 'V4', rad: null, desc: '前壁/心尖', type: 'chest' },
        { name: 'V5', rad: null, desc: '侧壁', type: 'chest' },
        { name: 'V6', rad: null, desc: '侧壁', type: 'chest' }
    ],

    // 右胸导联配置
    RIGHT_LEADS: [
        { name: 'V3R', rad: null, desc: '右室', type: 'right' },
        { name: 'V4R', rad: null, desc: '右室', type: 'right' },
        { name: 'V5R', rad: null, desc: '右室', type: 'right' }
    ],

    // 后壁导联配置
    POSTERIOR_LEADS: [
        { name: 'V7', rad: null, desc: '后壁', type: 'posterior' },
        { name: 'V8', rad: null, desc: '后壁', type: 'posterior' },
        { name: 'V9', rad: null, desc: '后壁', type: 'posterior' }
    ],

    // 显示状态 - 默认全部隐藏
    showLimbLeads: false,
    showChestLeads: false,
    showRightLeads: false,
    showPosteriorLeads: false,
    showMainVector: false,  // 总除极向量

    // 场景组引用
    limbLeadsGroup: null,
    chestLeadsGroup: null,
    rightLeadsGroup: null,
    posteriorLeadsGroup: null,
    mainVectorGroup: null,  // 总除极向量组


    /**
     * 创建浮动窗口HTML
     */
    createWindowHTML: function () {
        var windowHTML = `
            <div id="vector3d-window" class="vector3d-window hidden">
                <div class="vector3d-titlebar" id="vector3d-titlebar">
                    <span class="vector3d-title">心电向量系统</span>
                    <div class="vector3d-controls">
                        <button class="vector3d-close-btn" id="vector3d-close-btn">×</button>
                    </div>
                </div>
                <div class="vector3d-content" id="vector3d-content">
                    <div class="vector3d-canvas-container" id="vector3d-canvas-container"></div>
                    <div class="vector3d-options">
                        <div class="vector3d-option-group">
                            <label class="vector3d-checkbox">
                                <input type="checkbox" id="vector3d-limb-check">
                                <span class="vector3d-dot" style="background:#1976d2"></span>
                                肢体导联
                            </label>
                            <label class="vector3d-checkbox">
                                <input type="checkbox" id="vector3d-chest-check">
                                <span class="vector3d-dot" style="background:#00897b"></span>
                                胸导联 V1-V6
                            </label>
                            <label class="vector3d-checkbox">
                                <input type="checkbox" id="vector3d-right-check">
                                <span class="vector3d-dot" style="background:#7b1fa2"></span>
                                右胸导联
                            </label>
                            <label class="vector3d-checkbox">
                                <input type="checkbox" id="vector3d-posterior-check">
                                <span class="vector3d-dot" style="background:#c62828"></span>
                                后壁导联
                            </label>
                            <label class="vector3d-checkbox">
                                <input type="checkbox" id="vector3d-main-vector-check">
                                <span class="vector3d-dot" style="background:#ff6600"></span>
                                总除极向量
                            </label>
                        </div>
                    </div>
                </div>
                <div class="vector3d-resize-handle" id="vector3d-resize-handle"></div>
            </div>
        `;


        // 添加到页面
        var container = document.createElement('div');
        container.innerHTML = windowHTML;
        document.body.appendChild(container.firstElementChild);
    },

    /**
     * 初始化窗口拖动功能
     */
    initDraggable: function () {
        var self = this;
        var windowEl = document.getElementById('vector3d-window');
        var titlebar = document.getElementById('vector3d-titlebar');
        var isDragging = false;
        var startX, startY, initialX, initialY;

        titlebar.addEventListener('mousedown', function (e) {
            if (e.target.closest('.vector3d-controls')) return;
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            var rect = windowEl.getBoundingClientRect();
            initialX = rect.left;
            initialY = rect.top;
            windowEl.style.cursor = 'grabbing';
        });

        document.addEventListener('mousemove', function (e) {
            if (!isDragging) return;
            var dx = e.clientX - startX;
            var dy = e.clientY - startY;
            windowEl.style.left = (initialX + dx) + 'px';
            windowEl.style.top = (initialY + dy) + 'px';
            windowEl.style.right = 'auto';
            windowEl.style.bottom = 'auto';
        });

        document.addEventListener('mouseup', function () {
            isDragging = false;
            windowEl.style.cursor = '';
        });
    },

    /**
     * 初始化窗口缩放功能
     */
    initResizable: function () {
        var self = this;
        var windowEl = document.getElementById('vector3d-window');
        var resizeHandle = document.getElementById('vector3d-resize-handle');
        var isResizing = false;
        var startX, startY, startWidth, startHeight;

        resizeHandle.addEventListener('mousedown', function (e) {
            isResizing = true;
            startX = e.clientX;
            startY = e.clientY;
            startWidth = windowEl.offsetWidth;
            startHeight = windowEl.offsetHeight;
            e.preventDefault();
        });

        document.addEventListener('mousemove', function (e) {
            if (!isResizing) return;
            var newWidth = startWidth + (e.clientX - startX);
            var newHeight = startHeight + (e.clientY - startY);
            windowEl.style.width = Math.max(300, newWidth) + 'px';
            windowEl.style.height = Math.max(250, newHeight) + 'px';
            self.onWindowResize();
        });

        document.addEventListener('mouseup', function () {
            isResizing = false;
        });
    },

    /**
     * 打开3D向量窗口
     */
    openWindow: function () {
        var self = this;
        var windowEl = document.getElementById('vector3d-window');

        if (!windowEl) {
            this.createWindowHTML();
            this.initDraggable();
            this.initResizable();

            // 绑定关闭按钮
            document.getElementById('vector3d-close-btn').addEventListener('click', function () {
                self.closeWindow();
            });

            // 绑定导联组复选框
            document.getElementById('vector3d-limb-check').addEventListener('change', function (e) {
                self.showLimbLeads = e.target.checked;
                self.updateLeadVisibility('limb', e.target.checked);
            });

            document.getElementById('vector3d-chest-check').addEventListener('change', function (e) {
                self.showChestLeads = e.target.checked;
                self.updateLeadVisibility('chest', e.target.checked);
            });

            document.getElementById('vector3d-right-check').addEventListener('change', function (e) {
                self.showRightLeads = e.target.checked;
                self.updateLeadVisibility('right', e.target.checked);
            });

            document.getElementById('vector3d-posterior-check').addEventListener('change', function (e) {
                self.showPosteriorLeads = e.target.checked;
                self.updateLeadVisibility('posterior', e.target.checked);
            });

            document.getElementById('vector3d-main-vector-check').addEventListener('change', function (e) {
                self.showMainVector = e.target.checked;
                self.updateLeadVisibility('mainVector', e.target.checked);
            });


            windowEl = document.getElementById('vector3d-window');

        }

        windowEl.classList.remove('hidden');
        this.isWindowOpen = true;

        // 延迟初始化Three.js
        var canvasContainer = document.getElementById('vector3d-canvas-container');
        if (!this.isInitialized && canvasContainer) {
            setTimeout(function () {
                self.initThreeJS(canvasContainer);
            }, 100);
        } else if (this.renderer) {
            this.startAnimation();
        }
    },

    /**
     * 关闭3D向量窗口
     */
    closeWindow: function () {
        var windowEl = document.getElementById('vector3d-window');
        if (windowEl) {
            windowEl.classList.add('hidden');
        }
        this.isWindowOpen = false;
        this.stopAnimation();
    },

    /**
     * 切换窗口显示状态
     */
    toggleWindow: function () {
        if (this.isWindowOpen) {
            this.closeWindow();
        } else {
            this.openWindow();
        }
    },

    /**
     * 更新指定类型导联的可见性（同时控制3D对象和CSS2D标签）
     */
    updateLeadVisibility: function (leadType, visible) {
        var self = this;

        // 根据类型获取对应的父组（包含平面/环等装饰元素）
        var groupMap = {
            'limb': this.limbLeadsGroup,
            'chest': this.chestLeadsGroup,
            'right': this.rightLeadsGroup,
            'posterior': this.posteriorLeadsGroup,
            'mainVector': this.mainVectorGroup
        };

        // 控制父组可见性（平面、环等装饰元素）
        var targetGroup = groupMap[leadType];
        if (targetGroup) {
            targetGroup.visible = visible;
        }

        // 遍历所有导联箭头，控制匹配类型的每个箭头和标签
        this.leadGroups.forEach(function (item) {
            if (item.leadType === leadType) {
                // 控制箭头组的可见性
                if (item.group) {
                    item.group.visible = visible;
                }
                // 控制虚线的可见性
                if (item.line) {
                    item.line.visible = visible;
                }
                // 控制箭头头部的可见性
                if (item.head) {
                    item.head.visible = visible;
                }
                // 控制CSS2D标签的DOM可见性
                if (item.label) {
                    item.label.style.display = visible ? 'block' : 'none';
                }
                // 同时控制labelObj（CSS2DObject）的可见性
                if (item.labelObj) {
                    item.labelObj.visible = visible;
                }
            }
        });
    },


    /**
     * 切换18导联模式
     */
    toggle18LeadMode: function (is18Lead) {
        var self = this;

        // 更新3D对象可见性
        this.leadGroups.forEach(function (item) {
            if (item.isExtra) {
                item.group.visible = is18Lead;
            }
        });

        // 更新图例
        var extraLegends = document.querySelectorAll('.vector3d-extra-legend');
        extraLegends.forEach(function (el) {
            el.style.display = is18Lead ? 'flex' : 'none';
        });

        // 更新CSS标签
        var extraLabels = document.querySelectorAll('.vector3d-label-extra');
        extraLabels.forEach(function (el) {
            if (is18Lead) {
                el.classList.remove('vector3d-label-hidden');
            } else {
                el.classList.add('vector3d-label-hidden');
            }
        });
    },

    /**
     * 初始化Three.js场景
     */
    initThreeJS: function (container) {
        var self = this;
        var THREE = window.THREE;

        if (!THREE) {
            console.error('Three.js未加载');
            return;
        }

        var width = container.clientWidth || 450;
        var height = container.clientHeight || 300;

        // 确保容器有尺寸
        if (container.clientWidth === 0 || container.clientHeight === 0) {
            container.style.width = '100%';
            container.style.height = '300px';
            width = container.offsetWidth || 450;
            height = 300;
        }

        // 初始化弧度值
        this.initRadValues();

        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(this.COLORS.bg);
        this.scene.fog = new THREE.Fog(this.COLORS.bg, 60, 200);

        // 创建相机
        this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
        this.camera.position.set(30, 25, 40);
        this.camera.lookAt(0, 0, 0);

        // 创建灯光
        var ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
        this.scene.add(ambientLight);

        var dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(10, 40, 20);
        this.scene.add(dirLight);

        // 创建对象
        this.createHumanBody();
        this.createCenterMarker();
        this.createMainVector();  // 创建总除极向量
        this.createLimbSystem();
        this.createFullChestSystem();
        this.createDirectionalLabels();
        this.createEnvironment();

        // 显式执行一次初始隐藏，确保状态同步
        this.updateLeadVisibility('limb', false);
        this.updateLeadVisibility('chest', false);
        this.updateLeadVisibility('right', false);
        this.updateLeadVisibility('posterior', false);
        this.updateLeadVisibility('mainVector', false);

        // 创建渲染器
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(width, height);
        container.appendChild(this.renderer.domElement);

        // 创建CSS2D渲染器（用于标签）
        var CSS2DRendererClass = window.CSS2DRenderer || (THREE.CSS2DRenderer);
        if (CSS2DRendererClass) {
            this.labelRenderer = new CSS2DRendererClass();
            this.labelRenderer.setSize(width, height);
            this.labelRenderer.domElement.style.position = 'absolute';
            this.labelRenderer.domElement.style.top = '0px';
            this.labelRenderer.domElement.style.pointerEvents = 'none'; // 关键：允许点击穿透
            container.appendChild(this.labelRenderer.domElement);
        }

        // 创建控制器
        var OrbitControlsClass = window.OrbitControls || (THREE.OrbitControls);
        if (OrbitControlsClass) {
            this.controls = new OrbitControlsClass(this.camera, this.renderer.domElement); // 绑定到canvas元素
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.1;
            this.controls.rotateSpeed = 0.6;
            this.controls.minDistance = 10;
            this.controls.maxDistance = 150;
            this.controls.target.set(0, 0, 0);

            // 解决OrbitControls与HTML覆盖层冲突
            // 如果labelRenderer存在，OrbitControls默认应该绑定到它上面接收事件？
            // 不，pointerEvents = 'none' 应该让事件穿透到下层的renderer.domElement
            // 但如果OrbitControls仍有问题，可以尝试绑定到container
        }

        this.isInitialized = true;
        this.startAnimation();
    },

    /**
     * 初始化弧度值
     */
    initRadValues: function () {
        var THREE = window.THREE;
        if (!THREE) return;

        // 使用CSS2DObject类
        this.CSS2DObject = window.CSS2DObject || (THREE.CSS2DObject);


        this.CHEST_LEADS[0].rad = THREE.MathUtils.degToRad(120);
        this.CHEST_LEADS[1].rad = THREE.MathUtils.degToRad(100);
        this.CHEST_LEADS[2].rad = THREE.MathUtils.degToRad(80);
        this.CHEST_LEADS[3].rad = THREE.MathUtils.degToRad(60);
        this.CHEST_LEADS[4].rad = THREE.MathUtils.degToRad(30);
        this.CHEST_LEADS[5].rad = THREE.MathUtils.degToRad(0);

        this.RIGHT_LEADS[0].rad = THREE.MathUtils.degToRad(135);
        this.RIGHT_LEADS[1].rad = THREE.MathUtils.degToRad(150);
        this.RIGHT_LEADS[2].rad = THREE.MathUtils.degToRad(170);

        this.POSTERIOR_LEADS[0].rad = THREE.MathUtils.degToRad(-30);
        this.POSTERIOR_LEADS[1].rad = THREE.MathUtils.degToRad(-60);
        this.POSTERIOR_LEADS[2].rad = THREE.MathUtils.degToRad(-90);
    },

    /**
     * 创建增强版人体模型 - 更符合真实人体解剖
     */
    createHumanBody: function () {
        var THREE = window.THREE;
        var bodyGroup = new THREE.Group();

        // 皮肤材质（半透明）
        var skinMat = new THREE.MeshPhysicalMaterial({
            color: 0xe8d4c8,
            transparent: true,
            opacity: 0.05,
            roughness: 0.3,
            metalness: 0.0,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        // 骨骼材质（白色微透明）
        var boneMat = new THREE.MeshPhysicalMaterial({
            color: 0xf5f5dc,
            transparent: true,
            opacity: 0.15,
            roughness: 0.5,
            metalness: 0.0,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        // === 躯干外轮廓 ===
        var chestGeo = new THREE.CylinderGeometry(14, 11, 24, 32);
        var chest = new THREE.Mesh(chestGeo, skinMat);
        chest.scale.z = 0.6;
        chest.position.y = 8;
        bodyGroup.add(chest);

        // === 胸廓骨骼 (肋骨轮廓) ===
        var ribCageGroup = new THREE.Group();
        for (var i = 0; i < 6; i++) {
            var ribRadius = 12 - i * 0.8;
            var ribGeo = new THREE.TorusGeometry(ribRadius, 0.3, 8, 32, Math.PI);
            var rib = new THREE.Mesh(ribGeo, boneMat);
            rib.rotation.x = Math.PI / 2;
            rib.rotation.z = Math.PI;
            rib.position.y = 16 - i * 4;
            rib.position.z = 2;
            ribCageGroup.add(rib);
        }
        bodyGroup.add(ribCageGroup);

        // === 脊柱 ===
        var spineGroup = new THREE.Group();
        for (var j = 0; j < 12; j++) {
            var vertebraGeo = new THREE.CylinderGeometry(1.2, 1.2, 1.8, 8);
            var vertebra = new THREE.Mesh(vertebraGeo, boneMat);
            vertebra.position.set(0, 18 - j * 2.5, -6);
            spineGroup.add(vertebra);
        }
        bodyGroup.add(spineGroup);

        // === 胸骨 ===
        var sternumGeo = new THREE.BoxGeometry(2.5, 14, 1);
        var sternum = new THREE.Mesh(sternumGeo, boneMat);
        sternum.position.set(0, 10, 8);
        bodyGroup.add(sternum);

        // === 肩膀和手臂 ===
        var shoulderGeo = new THREE.CapsuleGeometry(4, 8, 4, 16);
        var leftShoulder = new THREE.Mesh(shoulderGeo, skinMat);
        leftShoulder.rotation.z = Math.PI / 5;
        leftShoulder.position.set(14, 16, 0);
        bodyGroup.add(leftShoulder);

        var rightShoulder = new THREE.Mesh(shoulderGeo, skinMat);
        rightShoulder.rotation.z = -Math.PI / 5;
        rightShoulder.position.set(-14, 16, 0);
        bodyGroup.add(rightShoulder);

        // === 锁骨 ===
        var clavicleGeo = new THREE.CapsuleGeometry(0.5, 10, 4, 8);
        var leftClavicle = new THREE.Mesh(clavicleGeo, boneMat);
        leftClavicle.rotation.z = Math.PI / 2 - 0.2;
        leftClavicle.position.set(7, 20, 5);
        bodyGroup.add(leftClavicle);

        var rightClavicle = new THREE.Mesh(clavicleGeo, boneMat);
        rightClavicle.rotation.z = -Math.PI / 2 + 0.2;
        rightClavicle.position.set(-7, 20, 5);
        bodyGroup.add(rightClavicle);

        // === 颈部和头部 ===
        var neckGeo = new THREE.CylinderGeometry(5, 6, 7, 32);
        var neck = new THREE.Mesh(neckGeo, skinMat);
        neck.position.set(0, 24, 0);
        bodyGroup.add(neck);

        var headGeo = new THREE.SphereGeometry(7.5, 32, 32);
        var head = new THREE.Mesh(headGeo, skinMat);
        head.position.set(0, 32, 1);
        head.scale.set(0.85, 1.05, 0.95);
        bodyGroup.add(head);

        // === 腰部 ===
        var waistGeo = new THREE.CylinderGeometry(11, 12, 14, 32);
        var waist = new THREE.Mesh(waistGeo, skinMat);
        waist.scale.z = 0.6;
        waist.position.set(0, -10, 0);
        bodyGroup.add(waist);

        bodyGroup.position.set(0, -8, 0); // 整体下移并对齐中矢状面
        this.scene.add(bodyGroup);
    },




    /**
     * 创建中心标记
     */
    createCenterMarker: function () {
        var THREE = window.THREE;
        var group = new THREE.Group();

        var geo = new THREE.SphereGeometry(0.6, 32, 32);
        var mat = new THREE.MeshLambertMaterial({ color: 0x333333 });
        var node = new THREE.Mesh(geo, mat);
        group.add(node);

        var div = document.createElement('div');
        div.className = 'label label-center';
        div.innerHTML = '';
        var label = new this.CSS2DObject(div);
        label.position.set(0, 0, 0);
        group.add(label);

        this.scene.add(group);
    },

    /**
     * 创建总除极向量 (Main Depolarization Vector)
     * 从中心点指向右下方约60度方向，代表心脏整体除极方向
     */
    createMainVector: function () {
        var THREE = window.THREE;
        var self = this;

        // 创建向量组
        var group = new THREE.Group();
        this.mainVectorGroup = group;

        // 向量参数：指向右下前方，代表真实的3D心脏除极方向
        var length = 12;  // 向量长度
        var colorHex = 0xff6600;  // 橙色

        // 计算方向向量 (3D向量：往右、往下、往前)
        // x正 = 患者左侧(观察者视角右侧)
        // y负 = 下方
        // z正 = 前方
        var dir = new THREE.Vector3(
            0.5,   // x: 向右 (患者左侧)
            -0.7,  // y: 向下
            0.5    // z: 向前
        ).normalize();

        // 创建箭头线条 (实线，不是虚线)
        var points = [new THREE.Vector3(0, 0, 0), dir.clone().multiplyScalar(length)];
        var lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        var lineMat = new THREE.LineBasicMaterial({
            color: colorHex,
            linewidth: 3,
            transparent: true,
            opacity: 1,
            depthWrite: false
        });
        var line = new THREE.Line(lineGeo, lineMat);
        group.add(line);

        // 创建箭头头部
        var headGeo = new THREE.ConeGeometry(0.6, 2, 16);
        var headMat = new THREE.MeshLambertMaterial({
            color: colorHex,
            transparent: true,
            opacity: 1,
            depthWrite: false
        });
        var head = new THREE.Mesh(headGeo, headMat);

        // 将箭头头部放置到向量末端并旋转到正确方向
        head.position.copy(dir.clone().multiplyScalar(length));
        // 旋转箭头使其指向目标方向
        head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        group.add(head);

        // 创建CSS2D标签
        var div = document.createElement('div');
        div.className = 'label label-lead lead-orange';
        div.style.display = 'none';  // 初始隐藏
        div.innerHTML = '<span style="font-weight:bold; color:#ff6600;">QRS电轴</span><br><span style="font-size:10px; color:#888;">约60°</span>';
        div.style.textAlign = 'center';
        div.style.background = 'rgba(255,255,255,0.9)';
        div.style.padding = '4px 8px';
        div.style.borderRadius = '4px';
        div.style.border = '1px solid #ff6600';
        div.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';

        if (this.CSS2DObject) {
            var label = new this.CSS2DObject(div);
            label.position.copy(dir.clone().multiplyScalar(length + 3));
            group.add(label);

            // 添加到跟踪数组
            this.leadGroups.push({
                group: group,
                line: line,
                head: head,
                label: div,
                labelObj: label,
                isExtra: false,
                leadType: 'mainVector',
                leadName: 'QRS电轴'
            });
        }

        // 初始状态隐藏
        group.visible = false;
        this.scene.add(group);
    },


    /**
     * 创建方向标签
     */
    createDirectionalLabels: function () {
        var THREE = window.THREE;
        var radius = 22;
        var group = new THREE.Group();
        var directions = [
            { text: 'S (上)', x: 0, y: radius, z: 0 },
            { text: 'I (下)', x: 0, y: -radius, z: 0 },
            { text: 'L (左)', x: radius, y: 0, z: 0 },
            { text: 'R (右)', x: -radius, y: 0, z: 0 },
            { text: 'A (前)', x: 0, y: 0, z: radius * 0.8 },
            { text: 'P (后)', x: 0, y: 0, z: -radius * 0.8 }
        ];

        var self = this;
        directions.forEach(function (d) {
            var div = document.createElement('div');
            div.className = 'label label-direction';
            div.innerHTML = d.text;
            var label = new self.CSS2DObject(div);
            label.position.set(d.x, d.y, d.z);
            group.add(label);
        });
        this.scene.add(group);
    },

    /**
     * 创建环境
     */
    createEnvironment: function () {
        var THREE = window.THREE;

        // 增加网格背景的白色色调
        var planeGeo = new THREE.PlaneGeometry(80, 80);
        var planeMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.15 // 微弱的白色背景感
        });
        var bgPlane = new THREE.Mesh(planeGeo, planeMat);
        bgPlane.rotation.x = -Math.PI / 2;
        bgPlane.position.y = -35.1; // 略低于网格
        this.scene.add(bgPlane);

        // 创建投影平面（原来的）
        var shadowPlaneGeo = new THREE.PlaneGeometry(200, 200);
        var shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.05 });
        var shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.y = -35.2;
        this.scene.add(shadowPlane);

        // 增强网格
        var grid = new THREE.GridHelper(80, 40, this.COLORS.grid, this.COLORS.grid);
        grid.position.y = -35;
        grid.material.opacity = 1.0; // 纯白不透明，视觉上更粗更亮
        grid.material.transparent = false;
        this.scene.add(grid);
    },

    /**
     * 创建虚线箭头
     */
    createDashedArrow: function (dir, length, colorHex, labelData, className, isExtra, leadType) {
        var THREE = window.THREE;
        var self = this;
        isExtra = isExtra || false;
        leadType = leadType || 'unknown';

        var group = new THREE.Group();

        // 创建虚线
        var points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, length, 0)];
        var lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        var lineMat = new THREE.LineDashedMaterial({
            color: colorHex,
            linewidth: 2,
            scale: 1,
            dashSize: 0.5,
            gapSize: 0.3,
            transparent: true,
            opacity: 1,
            depthWrite: false
        });

        var line = new THREE.Line(lineGeo, lineMat);
        line.computeLineDistances();
        group.add(line);

        // 创建箭头头部
        var headGeo = new THREE.ConeGeometry(0.4, 1.5, 16);
        headGeo.translate(0, length, 0);
        var headMat = new THREE.MeshLambertMaterial({
            color: colorHex,
            transparent: true,
            opacity: 1,
            depthWrite: false
        });
        var head = new THREE.Mesh(headGeo, headMat);
        group.add(head);

        // 创建文本标签
        var div = document.createElement('div');
        var extraClass = isExtra ? 'vector3d-label-extra' : '';
        div.className = `label label-lead ${className} ${extraClass}`;
        // 初始状态下全部隐藏
        div.style.display = 'none';
        div.innerHTML = `<span>${labelData.name}</span>`;
        if (this.CSS2DObject) {
            var label = new this.CSS2DObject(div);
            label.position.set(0, length + 2.5, 0);
            group.add(label);

            // 添加到跟踪数组（包含leadType以便切换时控制）
            this.leadGroups.push({
                group: group,
                line: line,
                head: head,
                label: div,
                labelObj: label,
                isExtra: isExtra,
                leadType: leadType,
                leadName: labelData.name
            });
        } else {
            this.leadGroups.push({ group: group, line: line, head: head, isExtra: isExtra, leadType: leadType });
        }

        // 设置方向
        var axis = new THREE.Vector3(0, 1, 0);
        group.quaternion.setFromUnitVectors(axis, dir.clone().normalize());

        return group;
    },


    /**
     * 创建肢体导联系统
     */
    createLimbSystem: function () {
        var THREE = window.THREE;
        var self = this;
        var radius = 14;
        var group = new THREE.Group();

        // 创建平面
        var planeGeo = new THREE.CircleGeometry(radius + 1, 64);
        var planeMat = new THREE.MeshBasicMaterial({
            color: this.COLORS.limb,
            transparent: true,
            opacity: 0.05,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        var plane = new THREE.Mesh(planeGeo, planeMat);
        group.add(plane);

        // 创建环
        var ringGeo = new THREE.RingGeometry(radius, radius + 0.1, 64);
        var ringMat = new THREE.MeshBasicMaterial({
            color: this.COLORS.limb,
            opacity: 0.4,
            transparent: true,
            side: THREE.DoubleSide
        });
        var ring = new THREE.Mesh(ringGeo, ringMat);
        group.add(ring);

        // 创建导联箭头 - 使用每个导联的独立颜色
        this.LIMB_LEADS.forEach(function (lead) {
            var rad = THREE.MathUtils.degToRad(-lead.angle);
            var dir = new THREE.Vector3(Math.cos(rad), Math.sin(rad), 0);
            var leadColor = self.LEAD_COLORS[lead.name] || self.COLORS.limb;
            var leadClass = self.LEAD_CLASS[lead.name] || 'limb';
            var arrow = self.createDashedArrow(dir, radius, leadColor, lead, leadClass, false, 'limb');
            group.add(arrow);
        });

        this.limbLeadsGroup = group;
        this.scene.add(group);
        // 默认隐藏
        group.visible = false;
    },



    /**
     * 创建完整胸导联系统
     */
    createFullChestSystem: function () {
        var THREE = window.THREE;
        var self = this;
        var radius = 12;

        this.standardChestGroup = new THREE.Group();
        this.extraLeadsGroup = new THREE.Group();

        // 创建平面
        var planeGeo = new THREE.CircleGeometry(radius + 1, 64);
        var planeMat = new THREE.MeshBasicMaterial({
            color: this.COLORS.chest,
            transparent: true,
            opacity: 0.05,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        var plane = new THREE.Mesh(planeGeo, planeMat);
        plane.rotation.x = Math.PI / 2;
        this.standardChestGroup.add(plane);

        // 标准胸导联 V1-V6 - 使用每个导联的独立颜色
        this.CHEST_LEADS.forEach(function (lead) {
            var x = Math.cos(lead.rad) * radius;
            var z = Math.sin(lead.rad) * (radius * 0.85);
            var dir = new THREE.Vector3(x, 0, z).normalize();
            var leadColor = self.LEAD_COLORS[lead.name] || self.COLORS.chest;
            var leadClass = self.LEAD_CLASS[lead.name] || 'chest';
            var arrow = self.createDashedArrow(dir, radius, leadColor, lead, leadClass, false, 'chest');
            self.standardChestGroup.add(arrow);
        });

        // 右胸导联组（独立管理）
        this.rightLeadsGroup = new THREE.Group();
        this.RIGHT_LEADS.forEach(function (lead) {
            var leadColor = self.LEAD_COLORS[lead.name] || self.COLORS.right;
            var leadClass = self.LEAD_CLASS[lead.name] || 'right';
            var x = Math.cos(lead.rad) * radius;
            var z = Math.sin(lead.rad) * (radius * 0.85);
            var dir = new THREE.Vector3(x, 0, z).normalize();
            var arrow = self.createDashedArrow(dir, radius, leadColor, lead, leadClass, true, 'right');
            self.rightLeadsGroup.add(arrow);
        });

        // 后壁导联组（独立管理）
        this.posteriorLeadsGroup = new THREE.Group();
        this.POSTERIOR_LEADS.forEach(function (lead) {
            var leadColor = self.LEAD_COLORS[lead.name] || self.COLORS.post;
            var leadClass = self.LEAD_CLASS[lead.name] || 'posterior';
            var x = Math.cos(lead.rad) * radius;
            var z = Math.sin(lead.rad) * (radius * 0.85);
            var dir = new THREE.Vector3(x, 0, z).normalize();
            var arrow = self.createDashedArrow(dir, radius, leadColor, lead, leadClass, true, 'posterior');
            self.posteriorLeadsGroup.add(arrow);
        });

        // 保存胸导联组引用
        this.chestLeadsGroup = this.standardChestGroup;

        this.scene.add(this.standardChestGroup);
        this.scene.add(this.rightLeadsGroup);
        this.scene.add(this.posteriorLeadsGroup);

        // 默认隐藏所有导联组
        this.standardChestGroup.visible = false;
        this.rightLeadsGroup.visible = false;
        this.posteriorLeadsGroup.visible = false;
    },



    /**
     * 窗口大小改变处理
     */
    onWindowResize: function () {
        var container = document.getElementById('vector3d-canvas-container');
        if (!container || !this.camera || !this.renderer) return;

        var width = container.clientWidth;
        var height = container.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);

        if (this.labelRenderer) {
            this.labelRenderer.setSize(width, height);
        }
    },

    /**
     * 开始动画循环
     */
    startAnimation: function () {
        var self = this;

        function animate() {
            self.animationId = requestAnimationFrame(animate);

            if (self.controls) {
                self.controls.update();
            }

            // 更新透明度
            self.updateOpacity();

            if (self.renderer && self.scene && self.camera) {
                self.renderer.render(self.scene, self.camera);
            }

            if (self.labelRenderer && self.scene && self.camera) {
                self.labelRenderer.render(self.scene, self.camera);
            }
        }

        animate();
    },

    /**
     * 停止动画循环
     */
    stopAnimation: function () {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    },

    /**
     * 更新导联透明度（基于相机角度）
     */
    updateOpacity: function () {
        var THREE = window.THREE;
        if (!this.camera || !THREE || this.leadGroups.length === 0) return;

        var camVec = this.camera.position.clone().sub(new THREE.Vector3(0, 0, 0)).normalize();
        var self = this;

        this.leadGroups.forEach(function (obj) {
            if (!obj.group.visible) return;

            var headPos = new THREE.Vector3();
            obj.head.getWorldPosition(headPos);
            var leadDir = headPos.normalize();
            var dot = camVec.dot(leadDir);

            var opacity = 1.0;
            if (dot >= -0.2) {
                opacity = 1;
            } else if (dot > -0.5) {
                opacity = (dot + 0.5) / 0.3;
            } else {
                opacity = 0;
            }

            obj.line.material.opacity = opacity;
            obj.head.material.opacity = opacity;
        });
    }
};

// 便捷函数
function toggleVectorWindow() {
    ECGViewer.VectorSystem.toggleWindow();
}
