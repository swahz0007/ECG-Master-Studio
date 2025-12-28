/**
 * ECGViewer - XML解析器模块
 * 解析ECG XML文件
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.XMLParser = {
    /**
     * 解析ECG XML文件
     * @param {string} xmlString - XML文件内容
     */
    parseAndPrepareECG: function (xmlString) {
        var State = ECGViewer.State;
        var Config = ECGViewer.Config;
        var Elements = ECGViewer.Elements;
        var Utils = ECGViewer.Utils;
        var Scale = ECGViewer.Scale;
        var Charts = ECGViewer.Charts;
        var MatrixParams = ECGViewer.MatrixParameters;
        var I18n = ECGViewer.I18n;

        var parser = new DOMParser();
        var xmlDoc = parser.parseFromString(xmlString, "application/xml");

        // 解析Matrix参数
        if (MatrixParams && MatrixParams.parseMatrixParameters) {
            MatrixParams.parseMatrixParameters(xmlDoc);
        }

        // 检查XML解析错误
        var parseError = xmlDoc.getElementsByTagName("parsererror");
        if (parseError.length > 0) {
            console.error("XML parsing error details:", parseError[0].innerHTML);
            Utils.showMessage('errorMessage', "errorXMLParse", true, true);
            Utils.showLoader(false);
            Elements.fileInputElement.disabled = false;
            return;
        }

        var restingECG = xmlDoc.getElementsByTagName("RestingECG")[0];
        if (!restingECG) {
            Utils.showMessage('errorMessage', "errorNoRestingECGTag", true, true);
            Utils.showLoader(false);
            Elements.fileInputElement.disabled = false;
            return;
        }

        // 解析患者信息
        var patientDemoNode = restingECG.getElementsByTagName("PatientDemographics")[0];
        State.patientInfo = {
            ID: Utils.getText(patientDemoNode, 'PatientID'),
            Age: Utils.getText(patientDemoNode, 'PatientAge'),
            Gender: Utils.getText(patientDemoNode, 'Gender')
        };

        // 解析ECG测量值
        var measurementsNode = restingECG.getElementsByTagName("RestingECGMeasurements")[0];
        State.ecgMeasurements = {
            VentRate: Utils.getText(measurementsNode, 'VentricularRate'),
            AtrialRate: Utils.getText(measurementsNode, 'AtrialRate'),
            PRInterval: Utils.getText(measurementsNode, 'PRInterval'),
            QRSDuration: Utils.getText(measurementsNode, 'QRSDuration'),
            QTInterval: Utils.getText(measurementsNode, 'QTInterval'),
            QTCorrected: Utils.getText(measurementsNode, 'QTCorrected'),
            PAxis: Utils.getText(measurementsNode, 'PAxis'),
            RAxis: Utils.getText(measurementsNode, 'RAxis'),
            TAxis: Utils.getText(measurementsNode, 'TAxis')
        };
        State.sokolowV1S_uV = null;
        State.sokolowV5R_uV = null;

        // 解析波形数据
        var waveforms = restingECG.getElementsByTagName("Waveform");
        var rhythmWaveform = null;
        var medianWaveformSource = null;

        for (var i = 0; i < waveforms.length; i++) {
            var wf = waveforms[i];
            var typeEl = wf.getElementsByTagName("WaveformType")[0];
            var type = typeEl ? typeEl.textContent : null;
            if (type === "Rhythm") rhythmWaveform = wf;
            else if (type === "Median") medianWaveformSource = wf;
        }

        var hasProcessedRhythmData = false;
        if (rhythmWaveform) {
            var sampleBaseEl = rhythmWaveform.getElementsByTagName("SampleBase")[0];
            var rhythmSampleRateText = sampleBaseEl ? sampleBaseEl.textContent : "500";
            State.currentSampleRate = parseInt(rhythmSampleRateText || "500");
            if (isNaN(State.currentSampleRate) || State.currentSampleRate <= 0) State.currentSampleRate = 500;

            var leadDataElements = rhythmWaveform.getElementsByTagName("LeadData");
            var tempLeadData = {};
            State.maxDataLength = 0;
            State.availableLeads = [];

            for (var j = 0; j < leadDataElements.length; j++) {
                var leadDataNode = leadDataElements[j];
                var leadIDEl = leadDataNode.getElementsByTagName("LeadID")[0];
                var leadID = leadIDEl ? leadIDEl.textContent : null;
                var waveFormElement = leadDataNode.getElementsByTagName("WaveFormData")[0];
                var waveFormData = waveFormElement ? (waveFormElement.textContent ? waveFormElement.textContent.trim() : null) : null;
                var scaleFactorEl = leadDataNode.getElementsByTagName("LeadAmplitudeUnitsPerBit")[0];
                var scaleFactorText = scaleFactorEl ? scaleFactorEl.textContent : "1.0";
                var scaleFactor = parseFloat(scaleFactorText || "1.0");
                if (isNaN(scaleFactor)) scaleFactor = 1.0;

                if (!leadID || !waveFormData) continue;

                try {
                    var binaryString = atob(waveFormData);
                    var samples = [];
                    for (var k = 0; k < binaryString.length; k += 2) {
                        if (k + 1 < binaryString.length) {
                            var value = (binaryString.charCodeAt(k + 1) << 8) | binaryString.charCodeAt(k);
                            if (value >= 32768) value -= 65536;
                            samples.push(Math.round(value * scaleFactor));
                        }
                    }
                    if (samples.length > 0) {
                        tempLeadData[leadID] = samples;
                        if (State.availableLeads.indexOf(leadID) < 0) State.availableLeads.push(leadID);
                        if (samples.length > State.maxDataLength) State.maxDataLength = samples.length;
                    }
                } catch (e) {
                    console.error(I18n.translate('errorProcessingRhythmLead', { leadID: leadID }), e);
                }
            }

            // 计算派生导联
            if (tempLeadData["I"] && tempLeadData["II"]) {
                var leadI = tempLeadData["I"];
                var leadII = tempLeadData["II"];
                var numSamples = Math.min(leadI.length, leadII.length);

                if (!tempLeadData["III"] && numSamples > 0) {
                    tempLeadData["III"] = [];
                    for (var m = 0; m < numSamples; m++) {
                        tempLeadData["III"].push(Math.round(leadII[m] - leadI[m]));
                    }
                }
                if (!tempLeadData["aVR"] && numSamples > 0) {
                    tempLeadData["aVR"] = [];
                    for (var n = 0; n < numSamples; n++) {
                        tempLeadData["aVR"].push(Math.round(-(leadI[n] + leadII[n]) / 2));
                    }
                }
                if (!tempLeadData["aVL"] && numSamples > 0) {
                    tempLeadData["aVL"] = [];
                    for (var o = 0; o < numSamples; o++) {
                        tempLeadData["aVL"].push(Math.round(leadI[o] - leadII[o] / 2));
                    }
                }
                if (!tempLeadData["aVF"] && numSamples > 0) {
                    tempLeadData["aVF"] = [];
                    for (var p = 0; p < numSamples; p++) {
                        tempLeadData["aVF"].push(Math.round(leadII[p] - leadI[p] / 2));
                    }
                }

                ["III", "aVR", "aVL", "aVF"].forEach(function (id) {
                    if (tempLeadData[id]) {
                        if (State.availableLeads.indexOf(id) < 0) State.availableLeads.push(id);
                        if (tempLeadData[id].length > State.maxDataLength) State.maxDataLength = tempLeadData[id].length;
                    }
                });
            }

            State.fullLeadData = tempLeadData;
            State.displayPoints = Math.floor(Config.displayWindowSeconds * State.currentSampleRate);
            hasProcessedRhythmData = State.availableLeads.length > 0;

            if (hasProcessedRhythmData) {
                Scale.calculateGlobalYAxisRange(State.fullLeadData);
                console.log('为所有导联设置统一Y轴范围: ' + State.globalYAxisMin + 'μV 到 ' + State.globalYAxisMax + 'μV');
            }
        }

        // 解析中值波形数据
        var hasProcessedMedianData = false;
        if (medianWaveformSource) {
            hasProcessedMedianData = this.parseMedianWaveform(medianWaveformSource);
        }

        // 解析间期测量数据
        this.parseIntervalMeasurements(restingECG);

        // 解析振幅测量数据
        this.parseAmplitudeMeasurements(restingECG);

        // 显示患者信息
        if ((State.patientInfo.ID !== 'N/A' && String(State.patientInfo.ID).trim() !== '') ||
            Object.keys(State.ecgMeasurements).some(function (key) {
                return State.ecgMeasurements[key] !== 'N/A' && String(State.ecgMeasurements[key]).trim() !== '';
            }) ||
            State.sokolowV1S_uV != null || State.sokolowV5R_uV != null) {
            Charts.displayPatientInfoAndMeasurements();
        } else {
            Elements.ecgInfoContainer.classList.add('hidden');
        }

        Utils.showLoader(false);
        Elements.fileInputElement.disabled = false;

        if (!hasProcessedRhythmData && !hasProcessedMedianData) {
            Utils.showMessage('errorMessage', 'errorNoValidECGData', true, true);
            Elements.rhythmGridContainer.innerHTML = '<p class="col-span-full text-center text-gray-500 p-4">' + I18n.translate('noDataToDisplayGeneral') + '</p>';
            Elements.medianGridContainer.classList.add('hidden');
            Elements.leadSelectionDiv.classList.add('hidden');
            Elements.rhythmControlsDiv.classList.add('hidden');
            Elements.startPauseButton.disabled = true;
            Elements.stopButton.disabled = true;
            Elements.toggleMedianViewButton.disabled = true;
            Elements.directionRadioButtons.forEach(function (radio) { radio.disabled = true; });
            return;
        }

        // 默认显示节律视图
        State.isMedianViewActive = false;
        Elements.medianGridContainer.classList.add('hidden');
        Elements.rhythmGridContainer.classList.remove('hidden');

        Elements.toggleMedianViewButton.textContent = I18n.translate('toggleMedianECG_rhythm');
        Elements.toggleMedianViewButton.disabled = !hasProcessedMedianData;

        if (hasProcessedRhythmData) {
            Elements.rhythmControlsDiv.classList.remove('hidden');
            Elements.leadSelectionDiv.classList.remove('hidden');
            Charts.populateLeadSelection();
            Charts.handleUpdateDisplay();
            Elements.directionRadioButtons.forEach(function (radio) { radio.disabled = false; });
        } else {
            Elements.rhythmControlsDiv.classList.add('hidden');
            Elements.leadSelectionDiv.classList.add('hidden');
            var rhythmPlaceholderText = I18n.translate('infoNoRhythmDataToDisplay');
            if (hasProcessedMedianData) rhythmPlaceholderText += I18n.translate('infoCanSwitchToMedian');
            Elements.rhythmGridContainer.innerHTML = '<p class="col-span-full text-center text-gray-500 p-4">' + rhythmPlaceholderText + '</p>';
            Elements.startPauseButton.disabled = true;
            Elements.directionRadioButtons.forEach(function (radio) { radio.disabled = true; });
        }
        Elements.stopButton.disabled = true;

        window.ecgDataJustLoaded = true;
        setTimeout(function () {
            window.ecgDataJustLoaded = false;
        }, 1500);

        ECGViewer.ViewController.handleXMLFileLoad();
        I18n.updateUIText();

        // 默认选中走纸模式
        var ltrRadio = document.getElementById('dir_ltr');
        var rtlRadio = document.getElementById('dir_rtl');
        if (ltrRadio) ltrRadio.checked = true;
        if (rtlRadio) rtlRadio.checked = false;
        State.animationDirection = 'ltr';
    },

    /**
     * 解析中值波形
     */
    parseMedianWaveform: function (medianWaveformSource) {
        var State = ECGViewer.State;
        var I18n = ECGViewer.I18n;

        var sampleBaseEl = medianWaveformSource.getElementsByTagName("SampleBase")[0];
        var medianSampleRateText = sampleBaseEl ? sampleBaseEl.textContent : "500";
        var medianSampleRate = parseInt(medianSampleRateText || "500");
        if (isNaN(medianSampleRate) || medianSampleRate <= 0) medianSampleRate = 500;

        var medianLeadDataElements = medianWaveformSource.getElementsByTagName("LeadData");
        var tempMedianData = {};

        for (var i = 0; i < medianLeadDataElements.length; i++) {
            var leadDataNode = medianLeadDataElements[i];
            var leadIDEl = leadDataNode.getElementsByTagName("LeadID")[0];
            var leadID = leadIDEl ? leadIDEl.textContent : null;
            var medianWaveFormElement = leadDataNode.getElementsByTagName("WaveFormData")[0];
            var medianWaveFormData = medianWaveFormElement ? (medianWaveFormElement.textContent ? medianWaveFormElement.textContent.trim() : null) : null;
            var medianScaleFactorEl = leadDataNode.getElementsByTagName("LeadAmplitudeUnitsPerBit")[0];
            var medianScaleFactorText = medianScaleFactorEl ? medianScaleFactorEl.textContent : "1.0";
            var medianScaleFactor = parseFloat(medianScaleFactorText || "1.0");
            if (isNaN(medianScaleFactor)) medianScaleFactor = 1.0;

            if (!leadID || !medianWaveFormData) continue;

            try {
                var binaryString = atob(medianWaveFormData);
                var samples = [];
                for (var j = 0; j < binaryString.length; j += 2) {
                    if (j + 1 < binaryString.length) {
                        var value = (binaryString.charCodeAt(j + 1) << 8) | binaryString.charCodeAt(j);
                        if (value >= 32768) value -= 65536;
                        samples.push(value * medianScaleFactor);
                    }
                }
                if (samples.length > 0) {
                    tempMedianData[leadID] = { samples: samples, sampleRate: medianSampleRate };
                }
            } catch (e) {
                console.error(I18n.translate('errorProcessingMedianLead', { leadID: leadID }), e);
            }
        }

        // 计算中值派生导联
        if (tempMedianData["I"] && tempMedianData["II"]) {
            var leadI = tempMedianData["I"].samples;
            var leadII = tempMedianData["II"].samples;
            var sampleRate = tempMedianData["I"].sampleRate;
            var numSamples = Math.min(leadI.length, leadII.length);

            if (!tempMedianData["III"] && numSamples > 0) {
                var iii = [];
                for (var k = 0; k < numSamples; k++) iii.push(leadII[k] - leadI[k]);
                tempMedianData["III"] = { samples: iii, sampleRate: sampleRate };
            }
            if (!tempMedianData["aVR"] && numSamples > 0) {
                var avr = [];
                for (var l = 0; l < numSamples; l++) avr.push(-(leadI[l] + leadII[l]) / 2);
                tempMedianData["aVR"] = { samples: avr, sampleRate: sampleRate };
            }
            if (!tempMedianData["aVL"] && numSamples > 0) {
                var avl = [];
                for (var m = 0; m < numSamples; m++) avl.push(leadI[m] - leadII[m] / 2);
                tempMedianData["aVL"] = { samples: avl, sampleRate: sampleRate };
            }
            if (!tempMedianData["aVF"] && numSamples > 0) {
                var avf = [];
                for (var n = 0; n < numSamples; n++) avf.push(leadII[n] - leadI[n] / 2);
                tempMedianData["aVF"] = { samples: avf, sampleRate: sampleRate };
            }
        }

        State.medianLeadData = tempMedianData;
        return Object.keys(State.medianLeadData).length > 0;
    },

    /**
     * 解析间期测量数据
     */
    parseIntervalMeasurements: function (restingECG) {
        var State = ECGViewer.State;
        var Config = ECGViewer.Config;
        var Utils = ECGViewer.Utils;

        State.medianIntervalData = {};
        var intervalMeasurementsNode = restingECG.getElementsByTagName("IntervalMeasurements")[0];
        if (!intervalMeasurementsNode) return;

        var measurementModeNode = intervalMeasurementsNode.getElementsByTagName("IntervalMeasurementMode")[0];
        if (!measurementModeNode) return;

        var mode = measurementModeNode.textContent;
        if (mode !== "Medians" && mode !== "Median") return;

        var measuredIntervalNodes = intervalMeasurementsNode.getElementsByTagName("MeasuredInterval");
        for (var i = 0; i < measuredIntervalNodes.length; i++) {
            var miNode = measuredIntervalNodes[i];
            var xmlLeadID = Utils.getText(miNode, "IntervalMeasurementLeadID");
            if (!xmlLeadID || xmlLeadID === 'N/A') continue;

            var keyLeadID = xmlLeadID.toUpperCase().replace(/^LEAD/, '');
            if (keyLeadID === "AVR") keyLeadID = "aVR";
            else if (keyLeadID === "AVL") keyLeadID = "aVL";
            else if (keyLeadID === "AVF") keyLeadID = "aVF";

            var canonicalLeadID = null;
            for (var j = 0; j < Config.standardDisplayOrder.length; j++) {
                if (Config.standardDisplayOrder[j].toUpperCase() === keyLeadID) {
                    canonicalLeadID = Config.standardDisplayOrder[j];
                    break;
                }
            }
            if (!canonicalLeadID) canonicalLeadID = keyLeadID;

            if (Config.standardDisplayOrder.indexOf(canonicalLeadID) >= 0) {
                State.medianIntervalData[canonicalLeadID] = {
                    pOn: Utils.getIntegerText(miNode, "IntervalMeasurementPOnset"),
                    pOff: Utils.getIntegerText(miNode, "IntervalMeasurementPOffset"),
                    qrsOn: Utils.getIntegerText(miNode, "IntervalMeasurementQOnset"),
                    qrsOff: Utils.getIntegerText(miNode, "IntervalMeasurementQOffset"),
                    tOff: Utils.getIntegerText(miNode, "IntervalMeasurementTOffset")
                };
            }
        }
    },

    /**
     * 解析振幅测量数据
     */
    parseAmplitudeMeasurements: function (restingECG) {
        var State = ECGViewer.State;
        var Config = ECGViewer.Config;
        var Utils = ECGViewer.Utils;

        State.medianAmplitudeData = {};
        var amplitudeMeasurementsNode = restingECG.getElementsByTagName("AmplitudeMeasurements")[0];
        if (!amplitudeMeasurementsNode) {
            console.warn("AmplitudeMeasurements node not found in XML.");
            return;
        }

        var measurementModeNode = amplitudeMeasurementsNode.getElementsByTagName("AmplitudeMeasurementMode")[0];
        if (!measurementModeNode || measurementModeNode.textContent !== "Median") {
            console.warn("AmplitudeMeasurementMode is not 'Median'. Found:", measurementModeNode ? measurementModeNode.textContent : "Node not found");
            return;
        }

        var measuredAmplitudeNodes = amplitudeMeasurementsNode.getElementsByTagName("MeasuredAmplitude");
        for (var i = 0; i < measuredAmplitudeNodes.length; i++) {
            var maNode = measuredAmplitudeNodes[i];
            var xmlLeadID = Utils.getText(maNode, "AmplitudeMeasurementLeadID");
            if (!xmlLeadID || xmlLeadID === 'N/A') continue;

            var keyLeadID = xmlLeadID.toUpperCase().replace(/^LEAD/, '');
            if (keyLeadID === "AVR") keyLeadID = "aVR";
            else if (keyLeadID === "AVL") keyLeadID = "aVL";
            else if (keyLeadID === "AVF") keyLeadID = "aVF";

            var canonicalLeadID = null;
            for (var j = 0; j < Config.standardDisplayOrder.length; j++) {
                if (Config.standardDisplayOrder[j].toUpperCase() === keyLeadID) {
                    canonicalLeadID = Config.standardDisplayOrder[j];
                    break;
                }
            }
            if (!canonicalLeadID) canonicalLeadID = keyLeadID;

            if (Config.standardDisplayOrder.indexOf(canonicalLeadID) >= 0) {
                if (!State.medianAmplitudeData[canonicalLeadID]) State.medianAmplitudeData[canonicalLeadID] = {};

                var waveID = Utils.getText(maNode, "AmplitudeMeasurementWaveID");
                var waveData = {
                    start: Utils.getIntegerText(maNode, "AmplitudeMeasurementStart"),
                    duration: Utils.getIntegerText(maNode, "AmplitudeMeasurementDuration"),
                    area: Utils.getNumericText(maNode, "AmplitudeMeasurementArea"),
                    peak: Utils.getNumericText(maNode, "AmplitudeMeasurementPeak")
                };

                if (waveID === "IE_P") State.medianAmplitudeData[canonicalLeadID].pWave = waveData;
                else if (waveID === "IE_T") State.medianAmplitudeData[canonicalLeadID].tWave = waveData;
                else if (waveID === "IE_R") State.medianAmplitudeData[canonicalLeadID].rWave = waveData;
                else if (waveID === "IE_S") State.medianAmplitudeData[canonicalLeadID].sWave = waveData;
                else if (waveID === "IE_Q") State.medianAmplitudeData[canonicalLeadID].qWave = waveData;

                // Sokolow-Lyon指数
                if (canonicalLeadID === 'V1' && waveID === 'IE_S') State.sokolowV1S_uV = waveData.peak;
                if (canonicalLeadID === 'V5' && waveID === 'IE_R') State.sokolowV5R_uV = waveData.peak;
            }
        }
    }
};

// 便捷函数
function parseAndPrepareECG(xmlString) {
    ECGViewer.XMLParser.parseAndPrepareECG(xmlString);
}
