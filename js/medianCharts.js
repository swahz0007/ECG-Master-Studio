/**
 * ECGViewer - 中值心电图模块
 * 中值ECG图表绑定和显示
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.MedianCharts = {
    /**
     * 初始化中值图表
     */
    initializeMedianCharts: function () {
        var State = ECGViewer.State;
        var Config = ECGViewer.Config;
        var Elements = ECGViewer.Elements;
        var I18n = ECGViewer.I18n;
        var Scale = ECGViewer.Scale;
        var self = this;

        // 清理旧tooltip
        var oldTooltip = document.getElementById('ecg-detailed-tooltip');
        if (oldTooltip) {
            document.body.removeChild(oldTooltip);
        }

        // 销毁现有中值图表
        for (var leadId in State.medianChartInstances) {
            if (State.medianChartInstances[leadId] && State.medianChartInstances[leadId].destroy) {
                State.medianChartInstances[leadId].destroy();
            }
            var canvas = document.getElementById('medianEcgChart-' + leadId);
            if (canvas) {
                if (canvas.mouseOverHandler) canvas.removeEventListener('mousemove', canvas.mouseOverHandler);
                if (canvas.mouseOutHandler) canvas.removeEventListener('mouseout', canvas.mouseOutHandler);
            }
        }
        State.medianChartInstances = {};

        var medianContainer = Elements.medianGridContainer;
        medianContainer.innerHTML = '';

        var matrixParamDiv = document.getElementById('matrixParametersContainer');

        // 获取振幅模式
        var amplitudeScaleEl = document.querySelector('input[name="amplitudeScale"]:checked');
        var amplitudeScale = amplitudeScaleEl ? amplitudeScaleEl.value : 'standard';
        var mmPerMv = (amplitudeScale === 'compact') ? 5 : 10;
        var pixelsPerMm = 4;
        var pixelsPerMv = mmPerMv * pixelsPerMm;

        if (State.isDetailedViewMode && State.currentDetailedLead) {
            // === 详细视图模式 ===
            medianContainer.className = 'mt-4';
            medianContainer.innerHTML = '';

            // 创建横向flex容器
            var flexContainer = document.createElement('div');
            flexContainer.className = 'median-detail-flex';

            // 图表部分
            var outerContainer = document.createElement('div');
            outerContainer.className = 'lead-chart-outer-container';

            var nameDisplay = document.createElement('div');
            nameDisplay.className = 'lead-name-display text-lg';
            nameDisplay.textContent = I18n.translate('leadLabel') + ' ' + State.currentDetailedLead + ' ' + I18n.translate('medianLeadDetailView');
            outerContainer.appendChild(nameDisplay);

            var medianDataEntry = State.medianLeadData[State.currentDetailedLead];
            if (!medianDataEntry) {
                medianContainer.innerHTML = '<p class="text-center text-gray-500">' + I18n.translate('medianDataUnavailable') + '</p>';
                return;
            }

            var samples = medianDataEntry.samples;
            var sampleRate = medianDataEntry.sampleRate || 500;

            // 计算波形振幅范围
            var rangeResult = Scale.calculateYAxisRange(samples);
            var yMin = rangeResult.yMin;
            var yMax = rangeResult.yMax;
            var amplitudeMv = (yMax - yMin) / 1000;

            var minBaseHeight = 120;
            var calculatedHeight = Math.max(minBaseHeight, Math.round(amplitudeMv * pixelsPerMv));
            var paddingPixels = 60;
            var totalHeight = calculatedHeight + paddingPixels;
            var maxHeight = 700;
            var finalHeight = Math.min(totalHeight, maxHeight);

            var chartContainer = document.createElement('div');
            chartContainer.className = 'lead-chart-container relative';
            chartContainer.style.height = finalHeight + 'px';
            chartContainer.dataset.amplitudeMv = amplitudeMv;
            chartContainer.dataset.yMin = yMin;
            chartContainer.dataset.yMax = yMax;

            var canvas = document.createElement('canvas');
            canvas.id = 'medianEcgChart-' + State.currentDetailedLead;
            chartContainer.appendChild(canvas);
            outerContainer.appendChild(chartContainer);
            flexContainer.appendChild(outerContainer);

            // 参数表格部分 - 总是创建新的容器并附加到flex中
            // 先移除页面中可能存在的旧容器
            var oldMatrixDiv = document.getElementById('matrixParametersContainer');
            if (oldMatrixDiv) {
                oldMatrixDiv.parentNode.removeChild(oldMatrixDiv);
            }

            // 创建新的参数容器并附加到flex容器
            var newMatrixDiv = document.createElement('div');
            newMatrixDiv.id = 'matrixParametersContainer';
            newMatrixDiv.className = 'matrix-parameters-container';
            newMatrixDiv.style.display = 'block';
            flexContainer.appendChild(newMatrixDiv);

            medianContainer.appendChild(flexContainer);

            Elements.colorPresetTabsDiv.classList.add('hidden');

            // 绘制详细心电图
            var intervalData = State.medianIntervalData[State.currentDetailedLead] || {};
            var amplitudeData = State.medianAmplitudeData[State.currentDetailedLead] || {};
            this.plotDetailedMedianECG(canvas, samples, sampleRate, State.currentDetailedLead, intervalData, amplitudeData);

            // 显示Matrix参数
            var currentLead = State.currentDetailedLead;
            setTimeout(function () {
                if (ECGViewer.MatrixParameters && ECGViewer.MatrixParameters.displayMatrixParameters) {
                    ECGViewer.MatrixParameters.displayMatrixParameters(currentLead);
                }
            }, 50);
        } else {
            // === 概览模式 ===
            medianContainer.className = 'median-overview-grid';
            Elements.colorPresetTabsDiv.classList.add('hidden');
            if (Elements.medianDetailedTooltip) Elements.medianDetailedTooltip.classList.add('hidden');

            // 隐藏参数表格
            if (matrixParamDiv) {
                matrixParamDiv.style.display = 'none';
                matrixParamDiv.innerHTML = '';
            }

            var fixedContainerSize = 180;
            var fixedChartSize = 160;

            Config.newMedianOverviewOrder.forEach(function (leadID) {
                var outerContainer = document.createElement('div');
                outerContainer.className = 'lead-chart-outer-container';
                outerContainer.style.width = fixedContainerSize + 'px';

                var nameDisplay = document.createElement('div');
                nameDisplay.className = 'lead-name-display';
                nameDisplay.textContent = leadID;
                outerContainer.appendChild(nameDisplay);

                if (State.medianLeadData[leadID]) {
                    var samples = State.medianLeadData[leadID].samples;
                    var sampleRate = State.medianLeadData[leadID].sampleRate;

                    var rangeResult = Scale.calculateYAxisRange(samples);
                    var yMin = rangeResult.yMin;
                    var yMax = rangeResult.yMax;

                    var chartContainer = document.createElement('div');
                    chartContainer.className = 'lead-chart-container';
                    chartContainer.style.width = fixedChartSize + 'px';
                    chartContainer.style.height = fixedChartSize + 'px';
                    chartContainer.dataset.amplitudeMv = (yMax - yMin) / 1000;
                    chartContainer.dataset.yMin = yMin;
                    chartContainer.dataset.yMax = yMax;

                    var canvas = document.createElement('canvas');
                    canvas.id = 'medianEcgChart-overview-' + leadID;
                    chartContainer.appendChild(canvas);
                    outerContainer.appendChild(chartContainer);

                    var timeLabels = [];
                    for (var i = 0; i < samples.length; i++) {
                        timeLabels.push(i / sampleRate);
                    }

                    State.medianChartInstances[leadID] = self.plotOverviewMedianECG(canvas, samples, timeLabels, sampleRate, leadID);

                    outerContainer.style.cursor = 'pointer';
                    (function (lid) {
                        outerContainer.addEventListener('click', function () {
                            State.isDetailedViewMode = true;
                            State.currentDetailedLead = lid;
                            self.initializeMedianCharts();
                            self.updateMedianControlButtons();
                        });
                    })(leadID);
                } else {
                    var chartContainer = document.createElement('div');
                    chartContainer.className = 'lead-chart-container';
                    chartContainer.style.width = fixedChartSize + 'px';
                    chartContainer.style.height = fixedChartSize + 'px';

                    var placeholder = document.createElement('div');
                    placeholder.className = 'flex items-center justify-center text-sm text-gray-500 p-2';
                    placeholder.textContent = I18n.translate('medianDataUnavailable');
                    placeholder.style.height = '100%';
                    chartContainer.appendChild(placeholder);
                    outerContainer.appendChild(chartContainer);
                }
                medianContainer.appendChild(outerContainer);
            });
        }
    },

    /**
     * 绘制概览模式中值ECG (使用Chart.js)
     */
    plotOverviewMedianECG: function (canvasElement, samples, timeLabels, sampleRate, leadID) {
        var Config = ECGViewer.Config;
        var Scale = ECGViewer.Scale;
        var I18n = ECGViewer.I18n;

        var ctx = canvasElement.getContext('2d');

        var result = Scale.scaleECGData(samples, leadID);
        var scaledSamples = result.scaledSamples;
        var scaleFactor = result.scaleFactor;

        canvasElement.dataset.ecgScaleFactor = scaleFactor;

        var rangeResult = Scale.calculateYAxisRange(samples);
        var yMin = rangeResult.yMin;
        var yMax = rangeResult.yMax;

        canvasElement.dataset.yMin = yMin;
        canvasElement.dataset.yMax = yMax;

        var squareSize = 160;
        canvasElement.width = squareSize;
        canvasElement.height = squareSize;

        var chartConfig = {
            type: 'line',
            data: {
                labels: timeLabels,
                datasets: [{
                    label: leadID,
                    data: scaledSamples,
                    borderColor: Config.colorPresets['classic'].color,
                    borderWidth: 1.5,
                    pointRadius: 0,
                    tension: 0,
                    spanGaps: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                aspectRatio: 1,
                animation: false,
                scales: {
                    x: {
                        type: 'linear',
                        min: timeLabels[0],
                        max: timeLabels[timeLabels.length - 1],
                        display: true,
                        title: { display: false },
                        grid: { display: false, drawOnChartArea: false, drawTicks: false },
                        ticks: { display: false }
                    },
                    y: {
                        display: true,
                        title: { display: false },
                        min: yMin,
                        max: yMax,
                        grid: { display: false, drawOnChartArea: false, drawTicks: false },
                        ticks: { display: false }
                    }
                },
                plugins: {
                    // 启用ECG网格显示粉色背景方格
                    ecgGrid: {
                        yAxisRange: { min: yMin, max: yMax }
                    },
                    legend: { display: false },
                    tooltip: {
                        enabled: false // 概览模式禁用tooltip
                    }
                }
            }
        };
        return new Chart(ctx, chartConfig);
    },

    /**
     * 绘制详细模式中值ECG (使用Canvas 2D API，支持涂色)
     */
    plotDetailedMedianECG: function (canvasElement, samples, sampleRate, leadID, intervalData, amplitudeData) {
        var State = ECGViewer.State;
        var Scale = ECGViewer.Scale;
        var I18n = ECGViewer.I18n;

        var ctx = canvasElement.getContext('2d');
        if (!ctx) return;

        // 设置高分辨率
        var dpr = window.devicePixelRatio || 1;
        var displayWidth = canvasElement.clientWidth;
        var displayHeight = canvasElement.clientHeight;
        canvasElement.width = displayWidth * dpr;
        canvasElement.height = displayHeight * dpr;
        canvasElement.style.width = displayWidth + 'px';
        canvasElement.style.height = displayHeight + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);

        if (!samples || samples.length === 0) {
            ctx.fillStyle = "#666";
            ctx.font = "16px Inter, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(I18n.translate('noWaveformData'), displayWidth / 2, displayHeight / 2);
            return;
        }

        var result = Scale.scaleECGData(samples, leadID);
        var scaledSamples = result.scaledSamples;
        var scaleFactor = result.scaleFactor;

        canvasElement.dataset.ecgScaleFactor = scaleFactor;

        var rangeResult = Scale.calculateYAxisRange(samples);
        var yMin = rangeResult.yMin;
        var yMax = rangeResult.yMax;

        canvasElement.dataset.yMin = yMin;
        canvasElement.dataset.yMax = yMax;

        var totalDurationSeconds = samples.length / sampleRate;
        var effectiveHeight = displayHeight - 60;

        var valueToY = function (val) {
            var normalizedPosition = (val - yMin) / (yMax - yMin);
            var yPixel = displayHeight - 30 - (normalizedPosition * effectiveHeight);
            return yPixel;
        };

        var sampleToX = function (sampleIndex) {
            return 30 + ((sampleIndex / (samples.length - 1)) * (displayWidth - 60));
        };

        // === 绘制浅色背景（不使用粉色心电图纸） ===
        ctx.fillStyle = "#FFFFFF"; // 纯白色背景
        ctx.fillRect(0, 0, displayWidth, displayHeight);

        // === 绘制P/QRS/T波区域涂色 ===
        var pOnSample = intervalData.pOn;
        var pOffSample = intervalData.pOff;
        var qrsOnSample = intervalData.qrsOn;
        var qrsOffSample = intervalData.qrsOff;
        var tOnSample = amplitudeData.tWave ? amplitudeData.tWave.start : null;
        var tOffSample = intervalData.tOff;
        var zeroYVal = valueToY(0);

        var pWaveColor = "rgba(255, 165, 0, 0.4)";   // 橙色
        var qrsColor = "rgba(0, 128, 0, 0.4)";      // 绿色
        var tWaveColor = "rgba(128, 0, 128, 0.4)";  // 紫色

        var fillWaveArea = function (startIndex, endIndex, color) {
            if (startIndex == null || endIndex == null || !Number.isFinite(startIndex) || !Number.isFinite(endIndex) || startIndex >= endIndex) return;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(sampleToX(startIndex), zeroYVal);
            for (var i = startIndex; i <= endIndex; i++) {
                if (i < samples.length) ctx.lineTo(sampleToX(i), valueToY(samples[i]));
            }
            ctx.lineTo(sampleToX(endIndex), zeroYVal);
            ctx.closePath();
            ctx.fill();
        };

        // 填充P波区域
        if (pOnSample != null && pOffSample != null) fillWaveArea(pOnSample, pOffSample, pWaveColor);
        // 填充QRS区域
        if (qrsOnSample != null && qrsOffSample != null) fillWaveArea(qrsOnSample, qrsOffSample, qrsColor);
        // 填充T波区域
        if (tOnSample != null && tOffSample != null && Number.isFinite(tOnSample) && Number.isFinite(tOffSample) && tOnSample < tOffSample) {
            fillWaveArea(tOnSample, tOffSample, tWaveColor);
        }

        // === 绘制波形 ===
        var waveformColor = '#000000';
        ctx.strokeStyle = waveformColor;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (var i = 0; i < samples.length; i++) {
            var x = sampleToX(i);
            var y = valueToY(samples[i]);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // === 绘制等电位线（0µV） ===
        if (yMin < 0 && yMax > 0) {
            var zeroY = valueToY(0);
            ctx.strokeStyle = "#cc0000";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(0, zeroY);
            ctx.lineTo(displayWidth, zeroY);
            ctx.stroke();

            ctx.fillStyle = "#cc0000";
            ctx.font = "12px Inter, sans-serif";
            ctx.textAlign = "left";
            ctx.fillText("0 mV", 5, zeroY - 3);
        }

        // === 绘制垂直间期线 ===
        ctx.lineWidth = 1.2;

        // P波起止线
        if (pOnSample != null && pOffSample != null && Number.isFinite(pOnSample) && Number.isFinite(pOffSample)) {
            var pStartX = sampleToX(pOnSample);
            var pEndX = sampleToX(pOffSample);
            ctx.strokeStyle = "#A0522D";
            ctx.beginPath(); ctx.moveTo(pStartX, 0); ctx.lineTo(pStartX, displayHeight); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(pEndX, 0); ctx.lineTo(pEndX, displayHeight); ctx.stroke();
        }

        // QRS起止线
        if (qrsOnSample != null && qrsOffSample != null && Number.isFinite(qrsOnSample) && Number.isFinite(qrsOffSample)) {
            var qrsStartX = sampleToX(qrsOnSample);
            var qrsEndX = sampleToX(qrsOffSample);
            ctx.strokeStyle = "#006400";
            ctx.beginPath(); ctx.moveTo(qrsStartX, 0); ctx.lineTo(qrsStartX, displayHeight); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(qrsEndX, 0); ctx.lineTo(qrsEndX, displayHeight); ctx.stroke();
        }

        // T波起止线
        if (tOnSample != null && tOffSample != null && Number.isFinite(tOnSample) && Number.isFinite(tOffSample)) {
            var tStartX = sampleToX(tOnSample);
            var tEndX = sampleToX(tOffSample);
            ctx.strokeStyle = "#4B0082";
            ctx.beginPath(); ctx.moveTo(tStartX, 0); ctx.lineTo(tStartX, displayHeight); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(tEndX, 0); ctx.lineTo(tEndX, displayHeight); ctx.stroke();
        }

        // === 绘制坐标轴标签 ===
        ctx.fillStyle = "#333";
        ctx.font = "12px Inter, sans-serif";

        // Y轴标签
        ctx.textAlign = "left";
        ctx.fillText((yMax / 1000).toFixed(1) + ' mV', 5, 15);
        ctx.fillText((yMin / 1000).toFixed(1) + ' mV', 5, displayHeight - 8);

        // 绘制刻度
        var rangeMV = (yMax - yMin) / 1000;
        var scaleStepMV;
        if (rangeMV <= 3) scaleStepMV = 0.5;
        else if (rangeMV <= 6) scaleStepMV = 1.0;
        else scaleStepMV = Math.ceil(rangeMV / 6);

        var scaleStepUV = scaleStepMV * 1000;
        ctx.strokeStyle = "#666";
        ctx.lineWidth = 1;

        // 0以上刻度
        for (var scaleVal = scaleStepUV; scaleVal < yMax; scaleVal += scaleStepUV) {
            var scaleY = valueToY(scaleVal);
            ctx.beginPath();
            ctx.moveTo(0, scaleY);
            ctx.lineTo(10, scaleY);
            ctx.stroke();
            ctx.fillText('+' + (scaleVal / 1000).toFixed(1) + ' mV', 15, scaleY + 4);
        }

        // 0以下刻度
        for (var scaleVal2 = -scaleStepUV; scaleVal2 > yMin; scaleVal2 -= scaleStepUV) {
            var scaleY2 = valueToY(scaleVal2);
            ctx.beginPath();
            ctx.moveTo(0, scaleY2);
            ctx.lineTo(10, scaleY2);
            ctx.stroke();
            ctx.fillText((scaleVal2 / 1000).toFixed(1) + ' mV', 15, scaleY2 + 4);
        }

        // 1mV参考标尺
        var refBarStartX = displayWidth - 50;
        var refBarEndX = displayWidth - 20;
        var refBarTopY = 30;
        var oneMvPixels = (1000 / (yMax - yMin)) * displayHeight;

        ctx.strokeStyle = "#000";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(refBarStartX, refBarTopY);
        ctx.lineTo(refBarStartX, refBarTopY + oneMvPixels);
        ctx.lineTo(refBarEndX, refBarTopY + oneMvPixels);
        ctx.stroke();

        ctx.fillStyle = "#000";
        ctx.textAlign = "center";
        ctx.fillText("1mV", (refBarStartX + refBarEndX) / 2, refBarTopY - 5);

        // X轴标签
        ctx.textAlign = "right";
        ctx.fillText((totalDurationSeconds * 1000).toFixed(0) + ' ms', displayWidth - 10, displayHeight - 8);
        ctx.textAlign = "center";
        ctx.fillText(I18n.translate('timeMsLabel'), displayWidth / 2, displayHeight - 8);

        // Y轴标题
        ctx.save();
        ctx.translate(15, displayHeight / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(I18n.translate('voltageUVLabel'), 0, 0);
        ctx.restore();
    },

    /**
     * 添加中值导联选择控件
     */
    addMedianLeadSelectionControls: function () {
        var State = ECGViewer.State;
        var Config = ECGViewer.Config;
        var I18n = ECGViewer.I18n;
        var self = this;

        var existingControls = document.getElementById('median-controls-container');
        if (existingControls) existingControls.remove();

        var controlsDiv = document.createElement('div');
        controlsDiv.id = 'median-controls-container';
        controlsDiv.className = 'flex flex-wrap items-center justify-center gap-3 p-3 bg-gray-50 rounded-lg mb-3';

        var selectLabel = document.createElement('span');
        selectLabel.className = 'text-sm font-medium text-gray-700';
        selectLabel.textContent = I18n.translate('selectLeadForDetails');
        controlsDiv.appendChild(selectLabel);

        var leadSelect = document.createElement('select');
        leadSelect.id = 'medianLeadSelector';
        leadSelect.className = 'px-3 py-1 border border-gray-300 rounded text-sm';

        var overviewOption = document.createElement('option');
        overviewOption.value = '';
        overviewOption.textContent = I18n.translate('overview');
        leadSelect.appendChild(overviewOption);

        Config.standardDisplayOrder.forEach(function (leadID) {
            if (State.medianLeadData[leadID]) {
                var option = document.createElement('option');
                option.value = leadID;
                option.textContent = I18n.translate('leadLabel') + ' ' + leadID;
                if (State.isDetailedViewMode && State.currentDetailedLead === leadID) {
                    option.selected = true;
                }
                leadSelect.appendChild(option);
            }
        });

        leadSelect.addEventListener('change', function () {
            var selectedLead = leadSelect.value;
            if (selectedLead === '') {
                State.isDetailedViewMode = false;
                State.currentDetailedLead = null;
            } else {
                State.isDetailedViewMode = true;
                State.currentDetailedLead = selectedLead;
            }
            self.initializeMedianCharts();
        });

        controlsDiv.appendChild(leadSelect);

        var medianGridContainer = ECGViewer.Elements.medianGridContainer;
        medianGridContainer.parentNode.insertBefore(controlsDiv, medianGridContainer);
    },

    /**
     * 更新导联选择器
     */
    updateMedianLeadSelector: function (leadID) {
        var selector = document.getElementById('medianLeadSelector');
        if (selector) {
            selector.value = leadID || '';
        }
    },

    /**
     * 更新中值控件按钮状态
     */
    updateMedianControlButtons: function () {
        var selector = document.getElementById('medianLeadSelector');
        if (selector && ECGViewer.State.currentDetailedLead) {
            selector.value = ECGViewer.State.currentDetailedLead;
        }
    }
};

// 便捷函数
function initializeMedianCharts() {
    ECGViewer.MedianCharts.initializeMedianCharts();
}
