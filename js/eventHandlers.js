/**
 * ECGViewer - 事件处理器模块
 * 绑定所有UI事件
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.EventHandlers = {
    /**
     * 初始化所有事件监听器
     */
    initEventListeners: function () {
        var self = this;
        var Elements = ECGViewer.Elements;
        var State = ECGViewer.State;
        var I18n = ECGViewer.I18n;
        var FileHandler = ECGViewer.FileHandler;
        var Animation = ECGViewer.Animation;
        var ViewController = ECGViewer.ViewController;
        var Charts = ECGViewer.Charts;

        // 文件输入监听 - 支持 Electron 自定义对话框
        if (Elements.fileInputElement) {
            // 获取文件选择标签（label）
            var fileInputLabel = document.querySelector('.file-input-label');

            if (fileInputLabel) {
                fileInputLabel.addEventListener('click', async function (e) {
                    // 检测是否在 Electron 环境中
                    if (window.electronAPI && window.electronAPI.isElectron) {
                        e.preventDefault(); // 阻止默认的 file input 行为

                        ECGViewer.Utils.showLoader(true);
                        ECGViewer.Utils.hideMessage('errorMessage');
                        ECGViewer.Utils.hideMessage('infoMessage');

                        try {
                            var result = await window.electronAPI.openXMLDialog();

                            if (!result.canceled && result.files.length > 0) {
                                State.loadedXmlFiles = [];
                                State.unshownXmlFiles = [];
                                State.currentFileIndex = -1;
                                if (Elements.randomSelectButton) {
                                    Elements.randomSelectButton.disabled = true;
                                }
                                if (Elements.competitionDemoButton) {
                                    Elements.competitionDemoButton.disabled = true;
                                }

                                // 直接使用主进程读取的文件内容
                                result.files.forEach(function (file, index) {
                                    State.loadedXmlFiles.push({
                                        name: file.name,
                                        content: file.content
                                    });
                                    State.unshownXmlFiles.push(index);
                                });

                                FileHandler.updateFileNameDisplay();
                                if (State.loadedXmlFiles.length > 0 && State.currentFileIndex === -1) {
                                    FileHandler.loadRandomFile();
                                }
                            } else {
                                ECGViewer.Utils.showLoader(false);
                            }
                        } catch (err) {
                            console.error('Electron dialog error:', err);
                            ECGViewer.Utils.showLoader(false);
                        }
                    }
                    // 如果不是 Electron 环境，让默认的 file input 行为继续
                });
            }

            // 保留原生 file input 的 change 事件监听（用于浏览器环境）
            Elements.fileInputElement.addEventListener('change', function (event) {
                var files = event.target.files;
                if (!files || files.length === 0) return;

                ECGViewer.Utils.showLoader(true);
                ECGViewer.Utils.hideMessage('errorMessage');
                ECGViewer.Utils.hideMessage('infoMessage');

                State.loadedXmlFiles = [];
                State.unshownXmlFiles = [];
                State.currentFileIndex = -1;
                if (Elements.randomSelectButton) {
                    Elements.randomSelectButton.disabled = true;
                }
                if (Elements.competitionDemoButton) {
                    Elements.competitionDemoButton.disabled = true;
                }

                FileHandler.processFiles(files, 0);
            });
        }


        // 随机选择按钮
        if (Elements.randomSelectButton) {
            Elements.randomSelectButton.addEventListener('click', function (e) {
                e.preventDefault();
                if (State.loadedXmlFiles.length > 0) {
                    FileHandler.loadRandomFile();
                }
            });
        }

        // 一键复赛演示准备按钮
        if (Elements.competitionDemoButton) {
            Elements.competitionDemoButton.addEventListener('click', function (e) {
                e.preventDefault();
                if (ECGViewer.DemoAssistant && ECGViewer.DemoAssistant.prepareCompetitionDemo) {
                    ECGViewer.DemoAssistant.prepareCompetitionDemo();
                }
            });
        }

        // 开始/暂停动画按钮
        if (Elements.startPauseButton) {
            Elements.startPauseButton.addEventListener('click', function () {
                Animation.startOrPauseAnimation();
            });
        }

        // 停止动画按钮
        if (Elements.stopButton) {
            Elements.stopButton.addEventListener('click', function () {
                Animation.stopAnimation();
            });
        }

        // 中值/节律切换按钮
        if (Elements.toggleMedianViewButton) {
            Elements.toggleMedianViewButton.addEventListener('click', function () {
                ViewController.toggleMedianView();
            });
        }

        // 动画方向选择
        Elements.directionRadioButtons.forEach(function (radio) {
            radio.addEventListener('change', function (event) {
                State.animationDirection = event.target.value;
            });
        });

        // 全选导联按钮
        if (Elements.selectAllLeadsButton) {
            Elements.selectAllLeadsButton.addEventListener('click', function () {
                document.querySelectorAll('input[name="selectedLeads"]').forEach(function (cb) {
                    if (!cb.disabled) cb.checked = true;
                });
                Charts.handleUpdateDisplay();
            });
        }

        // 清除导联按钮
        if (Elements.clearAllLeadsButton) {
            Elements.clearAllLeadsButton.addEventListener('click', function () {
                document.querySelectorAll('input[name="selectedLeads"]').forEach(function (cb) {
                    cb.checked = false;
                });
                Charts.handleUpdateDisplay();
            });
        }

        // 语言切换按钮
        if (Elements.languageSwitcher) {
            Elements.languageSwitcher.addEventListener('click', function () {
                I18n.toggleLanguage();
            });
            Elements.languageSwitcher.textContent = I18n.translate('switchLanguageToEn');
        }

        // 振幅比例选择
        var amplitudeScaleRadios = document.querySelectorAll('input[name="amplitudeScale"]');
        amplitudeScaleRadios.forEach(function (radio) {
            radio.addEventListener('change', function () {
                if (!State.isMedianViewActive) {
                    Charts.handleUpdateDisplay();
                }
            });
        });

        // 开发/考试模式切换
        var devModeRadio = document.getElementById('devModeRadio');
        var examModeRadio = document.getElementById('examModeRadio');
        if (devModeRadio) {
            devModeRadio.addEventListener('change', function () {
                FileHandler.updateFileNameDisplay();
            });
        }
        if (examModeRadio) {
            examModeRadio.addEventListener('change', function () {
                FileHandler.updateFileNameDisplay();
            });
        }

        // 窗口大小调整
        var resizeTimeout;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(function () {
                if (!State.isMedianViewActive && Object.keys(State.chartInstances).length > 0) {
                    for (var leadID in State.chartInstances) {
                        if (State.chartInstances[leadID]) {
                            State.chartInstances[leadID].resize();
                        }
                    }
                }
            }, 250);
        });

        // 全屏变化监听
        document.addEventListener('fullscreenchange', function () {
            var container = document.querySelector('.container');
            if (document.fullscreenElement) {
                container.classList.add('fullscreen-active');
            } else {
                container.classList.remove('fullscreen-active');
            }
        });

        // 默认导联按钮
        var defaultLeadsBtn = document.getElementById('defaultLeadsButton');
        if (defaultLeadsBtn) {
            defaultLeadsBtn.addEventListener('click', function () {
                var Config = ECGViewer.Config;
                document.querySelectorAll('input[name="selectedLeads"]').forEach(function (cb) {
                    cb.checked = Config.defaultLeads.includes(cb.value) && !cb.disabled;
                });
                Charts.handleUpdateDisplay();
            });
        }
    },

    /**
     * 初始化DOMContentLoaded事件
     */
    initDOMLoadedEvents: function () {
        var container = document.querySelector('.container');
        if (container) {
            container.classList.add('no-xml-loaded');
        }
    }
};
