/**
 * ECGViewer - 复赛演示辅助模块
 * 提供一键演示准备和全局异常兜底提示
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.DemoAssistant = {
    safetyHandlersBound: false,

    /**
     * 一键切到复赛演示起始状态
     */
    prepareCompetitionDemo: function () {
        var State = ECGViewer.State;
        var Utils = ECGViewer.Utils;
        var Config = ECGViewer.Config;
        var Animation = ECGViewer.Animation;
        var ViewController = ECGViewer.ViewController;
        var Charts = ECGViewer.Charts;
        var FileHandler = ECGViewer.FileHandler;

        try {
            Utils.hideMessage('errorMessage');
            Utils.hideMessage('infoMessage');

            if (!State.loadedXmlFiles || State.loadedXmlFiles.length === 0) {
                Utils.showMessage('infoMessage', 'infoDemoNeedFile', false, true);
                return;
            }

            // 若尚未选中病例，先进入一个可展示病例
            if (State.currentFileIndex === -1 || Object.keys(State.fullLeadData).length === 0) {
                FileHandler.loadRandomFile();
            }

            // 演示起点统一回到节律视图
            if (State.isMedianViewActive) {
                ViewController.toggleMedianView();
            }

            Animation.stopAnimation();

            // 模式统一为走纸模式（左到右），更符合讲解节奏
            var ltrRadio = document.getElementById('dir_ltr');
            var rtlRadio = document.getElementById('dir_rtl');
            if (ltrRadio) ltrRadio.checked = true;
            if (rtlRadio) rtlRadio.checked = false;
            State.animationDirection = 'ltr';

            // 振幅统一为标准比例
            var scaleStandard = document.getElementById('scale_standard');
            var scaleCompact = document.getElementById('scale_compact');
            if (scaleStandard) scaleStandard.checked = true;
            if (scaleCompact) scaleCompact.checked = false;

            // 导联统一为默认教学组合；若默认导联不可用则回退到前3个可用导联
            var selectedCount = this.applyDefaultLeads(Config.defaultLeads);
            if (selectedCount === 0) {
                selectedCount = this.applyFallbackLeads(3);
            }

            if (selectedCount > 0) {
                Charts.handleUpdateDisplay();
                Utils.showMessage('infoMessage', 'infoDemoPrepared', false, true);
            } else {
                Utils.showMessage('infoMessage', 'infoNoRhythmDataToDisplay', false, true);
            }
        } catch (err) {
            this.handleRuntimeIssue(err);
        }
    },

    /**
     * 应用默认导联选择
     */
    applyDefaultLeads: function (defaultLeads) {
        var selectedCount = 0;
        document.querySelectorAll('input[name="selectedLeads"]').forEach(function (cb) {
            var shouldSelect = defaultLeads.indexOf(cb.value) >= 0 && !cb.disabled;
            cb.checked = shouldSelect;
            if (shouldSelect) selectedCount++;
        });
        return selectedCount;
    },

    /**
     * 当默认导联不可用时，回退选择前 N 个可用导联
     */
    applyFallbackLeads: function (count) {
        var selected = 0;
        document.querySelectorAll('input[name="selectedLeads"]').forEach(function (cb) {
            if (selected < count && !cb.disabled) {
                cb.checked = true;
                selected++;
            }
        });
        return selected;
    },

    /**
     * 全局异常兜底监听
     */
    bindGlobalSafetyHandlers: function () {
        if (this.safetyHandlersBound) return;

        var self = this;

        window.addEventListener('error', function (event) {
            self.handleRuntimeIssue(event ? (event.error || event.message) : 'unknown error');
        });

        window.addEventListener('unhandledrejection', function (event) {
            self.handleRuntimeIssue(event ? event.reason : 'unhandled rejection');
        });

        this.safetyHandlersBound = true;
    },

    /**
     * 运行时异常兜底处理
     */
    handleRuntimeIssue: function (reason) {
        var Utils = ECGViewer.Utils;
        var detail = this.normalizeErrorDetail(reason);

        Utils.showLoader(false);
        try {
            if (ECGViewer.Animation && ECGViewer.Animation.stopAnimation) {
                ECGViewer.Animation.stopAnimation();
            }
        } catch (stopErr) {
            console.error('Fallback stop animation failed:', stopErr);
        }

        Utils.showMessage('errorMessage', 'errorRuntimeFallback', true, true);
        Utils.showMessage('infoMessage', 'infoRuntimeFallbackNext', false, true, { detail: detail });
        console.error('Runtime fallback triggered:', reason);
    },

    /**
     * 抽取简短错误信息，避免提示过长
     */
    normalizeErrorDetail: function (reason) {
        var detail = 'unknown';

        if (reason instanceof Error) {
            detail = reason.message || reason.name || 'error';
        } else if (typeof reason === 'string') {
            detail = reason;
        } else if (reason && typeof reason.message === 'string') {
            detail = reason.message;
        } else if (reason) {
            try {
                detail = JSON.stringify(reason);
            } catch (e) {
                detail = String(reason);
            }
        }

        if (detail.length > 120) {
            detail = detail.slice(0, 117) + '...';
        }

        return detail;
    }
};

