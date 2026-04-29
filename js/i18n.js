/**
 * ECGViewer - 国际化翻译模块
 * 中英文翻译系统
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.I18n = {
    currentLanguage: 'zh',

    translations: {
        pageTitle: { zh: "心电图教学工具合集", en: "ECG Teaching Tools Collection" },
        mainTitle: { zh: "心电图教学工具合集", en: "ECG Teaching Tools Collection" },
        switchLanguageToEn: { zh: "切换英文 ", en: "Switch to Chinese" },
        selectXMLFile: { zh: "选择 XML 文件", en: "Select XML File" },
        toggleMedianECG_rhythm: { zh: "节律心电图", en: "Rhythm ECG" },
        toggleMedianECG_median: { zh: "中值心电图", en: "Median ECG" },
        startAnimation: { zh: "开始动画", en: "Start Animation" },
        pauseAnimation: { zh: "暂停动画", en: "Pause Animation" },
        resumeAnimation: { zh: "继续动画", en: "Resume Animation" },
        stopAnimation: { zh: "停止动画", en: "Stop Animation" },
        modeLabel: { zh: "模式:", en: "Mode:" },
        monitorMode: { zh: "监护仪模式", en: "Monitor" },
        paperFeedMode: { zh: "走纸模式", en: "Paper Feed" },
        noFileSelected: { zh: "未选择文件", en: "No file selected" },
        fileSelectedPrefix: { zh: "已选择: ", en: "Selected: " },
        selectLeadsRhythm: { zh: "选择要显示的导联 (节律):", en: "Select Leads to Display (Rhythm):" },
        selectAll: { zh: "全选", en: "Select All" },
        clearAll: { zh: "清除", en: "Clear All" },
        copyright: { zh: "<span style=\"color:#FF6600; font-weight:bold; font-size:1.5em;\">作者：六脉神剑真厉害</span><br>版权归\"广西医科大学第一附属医院心电诊断科\"", en: "<span style=\"color:#FF6600; font-weight:bold; font-size:1.5em;\">Author: Liu Mai Shen Jian Zhen Li Hai</span><br>Copyright © Department of ECG Diagnosis, The First Affiliated Hospital of Guangxi Medical University" },
        patientID: { zh: "病历号", en: "Patient ID" },
        age: { zh: "年龄", en: "Age" },
        gender: { zh: "性别", en: "Gender" },
        ventRate: { zh: "心室率", en: "Ventricular Rate" },
        atrialRate: { zh: "心房率", en: "Atrial Rate" },
        prInterval: { zh: "PR 间期", en: "PR Interval" },
        qrsDuration: { zh: "QRS 时限", en: "QRS Duration" },
        qtInterval: { zh: "QT 间期", en: "QT Interval" },
        qtc: { zh: "QTc", en: "QTc" },
        pAxis: { zh: "P 轴", en: "P Axis" },
        rAxis: { zh: "R 轴", en: "R Axis" },
        tAxis: { zh: "T 轴", en: "T Axis" },
        sokolowLyonTitle: { zh: "Sokolow-Lyon 指数 (估算)", en: "Sokolow-Lyon Index (Est.)" },
        v1sDepth: { zh: "V1 S波深度", en: "V1 S-wave Depth" },
        v5rHeight: { zh: "V5 R波高度", en: "V5 R-wave Height" },
        sV1_rV5: { zh: "S(V1)+R(V5)", en: "S(V1)+R(V5)" },
        errorFileProcessing: { zh: "文件处理失败: ", en: "File processing failed: " },
        errorUnknownFileProcessing: { zh: "未知文件处理错误。请检查控制台获取详情。", en: "Unknown file processing error. Please check console for details." },
        errorFileRead: { zh: "无法读取文件。", en: "Unable to read file." },
        errorXMLParse: { zh: "XML 格式错误，无法解析。请检查控制台获取详情。", en: "XML format error, cannot parse. Please check console for details." },
        errorNoRestingECGTag: { zh: "无效的 ECG XML：未找到 RestingECG 标签。", en: "Invalid ECG XML: RestingECG tag not found." },
        errorProcessingRhythmLead: { zh: "处理节律导联 ${leadID} 出错: ", en: "Error processing rhythm lead ${leadID}: " },
        errorProcessingMedianLead: { zh: "处理中值导联 ${leadID} 出错: ", en: "Error processing median lead ${leadID}: " },
        errorNoValidECGData: { zh: "未能从XML文件中解析到任何有效的ECG波形数据。", en: "Could not parse any valid ECG waveform data from the XML file." },
        infoNoDataToSwitchView: { zh: "无数据显示，无法切换视图。", en: "No data to display, cannot switch view." },
        infoNoMedianData: { zh: "无中值心电图数据可供显示。", en: "No median ECG data to display." },
        infoNoRhythmData: { zh: "无节律心电图数据可供显示。", en: "No rhythm ECG data to display." },
        infoNoMedianDataFound: { zh: "未找到中值心电图数据。", en: "No median ECG data found." },
        infoNoMedianDataToDisplay: { zh: "无中值数据可显示。", en: "No median data to display." },
        infoNoRhythmDataToDisplay: { zh: "无节律数据显示。", en: "No rhythm data to display." },
        infoCanSwitchToMedian: { zh: "可切换到中值心电图查看。", en: " Can switch to median ECG view." },
        infoSwitchToRhythmForAnimation: { zh: "请切换回节律视图以进行动画操作。", en: "Please switch back to rhythm view to operate animation." },
        infoSelectLeadsFirst: { zh: "请先选择导联。", en: "Please select leads first." },
        infoNoValidWaveformForAnimation: { zh: "无有效波形数据用于动画。", en: "No valid waveform data for animation." },
        leadLabel: { zh: "导联", en: "Lead" },
        timeUnitSeconds: { zh: "秒", en: "s" },
        voltageUnitUV: { zh: "uV", en: "uV" },
        timeLabel: { zh: "时间", en: "Time" },
        medianLeadDetailView: { zh: "详细视图", en: "Detailed View" },
        medianDataUnavailable: { zh: "数据不可用", en: "Data unavailable" },
        selectLeadForDetails: { zh: "选择导联查看详情：", en: "Select Lead for Details:" },
        overview: { zh: "综合视图", en: "Overview" },
        noWaveformData: { zh: "无波形数据", en: "No waveform data" },
        timeMsLabel: { zh: "时间 (ms)", en: "Time (ms)" },
        voltageUVLabel: { zh: "电压 (µV)", en: "Voltage (µV)" },
        pAreaLabel: { zh: "P区面积", en: "P-Area" },
        tAreaLabel: { zh: "T区面积", en: "T-Area" },
        classicBlack: { zh: "经典黑", en: "Classic Black" },
        noDataToDisplayGeneral: { zh: "无数据显示。", en: "No data to display." },
        randomSelect: { zh: "随机选择", en: "Random File" },
        loopPoint: { zh: "循环点", en: "Loop Point" },
        standardLimbLead: { zh: "标准肢体导联", en: "Standard Limb Lead" },
        augmentedLimbLead: { zh: "加压单极肢体导联", en: "Augmented Limb Lead" },
        precordialLead: { zh: "胸前导联", en: "Precordial Lead" },
        v1Position: { zh: "右胸骨旁第4肋间", en: "Right sternal border, 4th intercostal space" },
        v2Position: { zh: "左胸骨旁第4肋间", en: "Left sternal border, 4th intercostal space" },
        v3Position: { zh: "V2和V4之间", en: "Between V2 and V4" },
        v4Position: { zh: "左锁骨中线第5肋间", en: "Left clavicular line, 5th intercostal space" },
        v5Position: { zh: "左前腋线与V4同水平", en: "Left anterior axillary line, level with V4" },
        v6Position: { zh: "左中腋线与V4同水平", en: "Left midaxillary line, level with V4" },
        rWaveAmplitude: { zh: "R波振幅", en: "R-wave Amplitude" },
        sWaveAmplitude: { zh: "S波振幅", en: "S-wave Amplitude" },
        qWaveAmplitude: { zh: "Q波振幅", en: "Q-wave Amplitude" },
        pWaveAmplitude: { zh: "P波振幅", en: "P-wave Amplitude" },
        tWaveAmplitude: { zh: "T波振幅", en: "T-wave Amplitude" },
        leadType: { zh: "导联类型", en: "Lead Type" },
        leadPosition: { zh: "导联位置/轴", en: "Lead Position/Axis" },
        examMode: { zh: "考试模式", en: "Exam Mode" },
        devMode: { zh: "开发模式", en: "Dev Mode" },
        fileLoadedGeneric: { zh: "已加载文件", en: "File loaded" },
        filesLoadedGeneric: { zh: "已加载多个文件", en: "Multiple files loaded" },
        configSettings: { zh: "配置", en: "Settings" },
        examModeDescription: { zh: "考试模式：隐藏文件名，适合教学使用", en: "Exam Mode: Hide filename, ideal for teaching" },
        devModeDescription: { zh: "开发模式：显示完整文件名，方便调试", en: "Dev Mode: Show full filename for debugging" },
        amplitudeScaleLabel: { zh: "振幅比例:", en: "Amplitude Scale" },
        standardScale: { zh: "标准(10mm/mV)", en: "Standard (10mm/mV)" },
        compactScale: { zh: "紧凑(5mm/mV)", en: "Compact (5mm/mV)" },
        defaultLeads: { zh: "默认", en: "Default" },
        vector3DSystem: { zh: "3D向量", en: "3D Vector" },
        wpwTool: { zh: "SMART-WPW", en: "SMART-WPW" },
        reentryTool: { zh: "心律失常机制", en: "Arrhythmia Mechanism" },
        competitionDemoPrepare: { zh: "复赛演示准备", en: "Competition Demo Prep" },
        infoDemoNeedFile: { zh: "请先加载至少 1 份 XML 文件，再执行复赛演示准备。", en: "Load at least one XML file before running demo preparation." },
        infoDemoPrepared: { zh: "复赛演示准备完成：已切换到节律视图、默认导联、走纸模式与标准振幅比例。", en: "Demo prep complete: rhythm view, default leads, paper-feed mode, and standard amplitude are ready." },
        errorRuntimeFallback: { zh: "出现运行异常，已进入兜底模式。请继续按主链路演示。", en: "A runtime issue occurred. Fallback mode is active. Continue with the core demo flow." },
        infoRuntimeFallbackNext: { zh: "建议操作：先切回“节律 -> 中值 -> 总结”主链路。技术信息：${detail}", en: "Suggested action: return to the core flow (Rhythm -> Median -> Summary). Technical detail: ${detail}" }
    },

    /**
     * 翻译函数
     * @param {string} key - 翻译键
     * @param {object} replacements - 占位符替换
     * @returns {string} 翻译后的文本
     */
    translate: function (key, replacements) {
        replacements = replacements || {};
        const langSet = this.translations[key];
        if (!langSet) {
            console.warn('Translation key "' + key + '" not found.');
            return key;
        }
        let text = langSet[this.currentLanguage] || langSet['zh'];
        for (const placeholder in replacements) {
            text = text.replace('${' + placeholder + '}', replacements[placeholder]);
        }
        return text;
    },

    /**
     * 更新所有UI文本
     */
    updateUIText: function () {
        const self = this;
        const State = ECGViewer.State;
        const Elements = ECGViewer.Elements;

        document.querySelectorAll('[data-translate-key]').forEach(function (element) {
            const key = element.getAttribute('data-translate-key');
            if (key) {
                if (element.tagName === 'TITLE') {
                    document.title = self.translate(key);
                } else if (element.tagName === 'INPUT' && element.type === 'file') {
                    // File input label is handled by its <label> element
                } else if (element.tagName === 'INPUT' && (element.type === 'button' || element.type === 'submit' || element.type === 'reset')) {
                    element.value = self.translate(key);
                } else {
                    if (key === 'copyright') {
                        element.innerHTML = self.translate(key);
                        element.style.display = 'block';
                        element.style.visibility = 'visible';
                    } else {
                        element.textContent = self.translate(key);
                    }
                }
            }
        });

        // 更新动态按钮文本
        if (Elements.startPauseButton) {
            if (Elements.startPauseButton.textContent !== self.translate('startAnimation')) {
                if (State.isAnimationRunning && !State.isAnimationPaused) {
                    Elements.startPauseButton.textContent = self.translate('pauseAnimation');
                } else if (State.isAnimationPaused) {
                    Elements.startPauseButton.textContent = self.translate('resumeAnimation');
                } else {
                    Elements.startPauseButton.textContent = self.translate('startAnimation');
                }
            }
        }

        // 更新中值/节律切换按钮
        if (Elements.toggleMedianViewButton) {
            const medianButtonKey = State.isMedianViewActive ? 'toggleMedianECG_rhythm' : 'toggleMedianECG_median';
            Elements.toggleMedianViewButton.textContent = self.translate(medianButtonKey);
        }

        // 重新渲染患者信息
        if (Elements.ecgInfoContainer && !Elements.ecgInfoContainer.classList.contains('hidden') && Object.keys(State.patientInfo).length > 0) {
            if (ECGViewer.Charts && ECGViewer.Charts.displayPatientInfoAndMeasurements) {
                ECGViewer.Charts.displayPatientInfoAndMeasurements();
            }
        }

        // 重新渲染图表
        if (Object.keys(State.fullLeadData).length > 0 && !State.isMedianViewActive) {
            const selectedLeads = [];
            document.querySelectorAll('input[name="selectedLeads"]:checked').forEach(function (cb) {
                selectedLeads.push(cb.value);
            });
            if (selectedLeads.length > 0 && ECGViewer.Charts && ECGViewer.Charts.initializeCharts) {
                ECGViewer.Charts.initializeCharts(selectedLeads, !State.isAnimationRunning);
            }
        } else if (Object.keys(State.medianLeadData).length > 0 && State.isMedianViewActive) {
            if (ECGViewer.MedianCharts && ECGViewer.MedianCharts.initializeMedianCharts) {
                ECGViewer.MedianCharts.initializeMedianCharts();
            }
        }

        // 更新文件名显示
        if (ECGViewer.FileHandler && ECGViewer.FileHandler.updateFileNameDisplay) {
            ECGViewer.FileHandler.updateFileNameDisplay();
        }

        // 更新错误/信息消息
        if (Elements.errorMsgDiv && !Elements.errorMsgDiv.classList.contains('hidden') && Elements.errorMsgDiv.getAttribute('data-translate-message-key')) {
            ECGViewer.Utils.showMessage('errorMessage', self.translate(Elements.errorMsgDiv.getAttribute('data-translate-message-key')), true);
        }
        if (Elements.infoMsgDiv && !Elements.infoMsgDiv.classList.contains('hidden') && Elements.infoMsgDiv.getAttribute('data-translate-message-key')) {
            ECGViewer.Utils.showMessage('infoMessage', self.translate(Elements.infoMsgDiv.getAttribute('data-translate-message-key')), false);
        }
    },

    /**
     * 切换语言
     */
    toggleLanguage: function () {
        this.currentLanguage = (this.currentLanguage === 'zh') ? 'en' : 'zh';
        this.updateUIText();
        if (ECGViewer.Elements.languageSwitcher) {
            ECGViewer.Elements.languageSwitcher.textContent = this.translate('switchLanguageToEn');
        }
    }
};

// 便捷函数
function translate(key, replacements) {
    return ECGViewer.I18n.translate(key, replacements);
}
