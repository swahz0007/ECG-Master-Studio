/**
 * ECGViewer - 图表绑定模块
 * 节律心电图的Chart.js绑定
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.Charts = {
    /**
     * 绑定单导联ECG波形到Canvas
     */
    plotInitialECGForLead: function (canvasElement, samples, labels, sampleRate, leadID, fixedYMin, fixedYMax) {
        var ctx = canvasElement.getContext('2d');
        var Config = ECGViewer.Config;
        var Scale = ECGViewer.Scale;

        var result = Scale.scaleECGData(samples, leadID);
        var scaledSamples = result.scaledSamples;
        var scaleFactor = result.scaleFactor;

        canvasElement.dataset.ecgScaleFactor = scaleFactor;
        canvasElement.dataset.yMin = fixedYMin;
        canvasElement.dataset.yMax = fixedYMax;

        var yAxisTicks = [];
        var tickStep = 500;
        var tick = Math.ceil(fixedYMin / tickStep) * tickStep;
        while (tick <= fixedYMax) {
            yAxisTicks.push(tick);
            tick += tickStep;
        }

        var amplitudeScaleEl = document.querySelector('input[name="amplitudeScale"]:checked');
        var amplitudeScale = amplitudeScaleEl ? amplitudeScaleEl.value : 'standard';
        var mmPerMv = (amplitudeScale === 'compact') ? 5 : 10;
        var pixelsPerMm = 4;
        var yRangeMV = (fixedYMax - fixedYMin) / 1000;
        var pixelsPerMv = mmPerMv * pixelsPerMm;

        var chartConfig = {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: translate('leadLabel') + ' ' + leadID + ' (' + translate('voltageUnitUV') + ')',
                    data: scaledSamples,
                    borderColor: Config.colorPresets['classic'].color,
                    borderWidth: 1.5,
                    pointRadius: 0,
                    tension: 0,
                    spanGaps: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 0 },
                scales: {
                    x: {
                        type: 'linear',
                        min: 0,
                        max: Config.displayWindowSeconds,
                        display: true,
                        title: { display: false },
                        grid: { display: false, drawOnChartArea: false, drawTicks: false },
                        ticks: {
                            display: true,
                            color: '#6b7280',
                            font: { size: 8 },
                            autoSkip: true,
                            maxTicksLimit: 10
                        }
                    },
                    y: {
                        display: true,
                        title: { display: false },
                        min: fixedYMin,
                        max: fixedYMax,
                        beginAtZero: false,
                        suggestedMin: fixedYMin,
                        suggestedMax: fixedYMax,
                        grace: '0%',
                        grid: { display: false, drawOnChartArea: false, drawTicks: false },
                        ticks: {
                            display: true,
                            autoSkip: false,
                            color: '#6b7280',
                            font: { size: 8 },
                            callback: function (value) {
                                if (yAxisTicks.includes(value)) {
                                    return (value / 1000).toFixed(1) + ' mV';
                                }
                                return '';
                            }
                        },
                        afterFit: function (scaleInstance) {
                            var idealHeightPx = Math.round(yRangeMV * pixelsPerMv);
                            scaleInstance.height = idealHeightPx;
                            var paddingTop = 20;
                            var paddingBottom = 20;
                            scaleInstance.paddingTop = paddingTop;
                            scaleInstance.paddingBottom = paddingBottom;
                            scaleInstance.height = idealHeightPx + paddingTop + paddingBottom;
                        }
                    }
                },
                plugins: {
                    ecgGrid: { yAxisRange: { min: fixedYMin, max: fixedYMax } },
                    legend: { display: false },
                    tooltip: {
                        enabled: true,
                        mode: 'index',
                        intersect: false,
                        bodyFont: { size: 9 },
                        titleFont: { size: 10 },
                        callbacks: {
                            title: function (tooltipItems) {
                                return translate('timeLabel') + ': ' + parseFloat(tooltipItems[0].label).toFixed(3) + translate('timeUnitSeconds');
                            },
                            label: function (context) {
                                var displayVal = context.parsed.y !== null ? Math.round(context.parsed.y) : 'N/A';
                                return translate('leadLabel') + ' ' + leadID + ': ' + displayVal + ' ' + translate('voltageUnitUV');
                            }
                        }
                    }
                }
            }
        };
        return new Chart(ctx, chartConfig);
    },

    /**
     * 初始化节律图表
     */
    initializeCharts: function (leadsToPlot, plotStatic) {
        var State = ECGViewer.State;
        var Config = ECGViewer.Config;
        var Elements = ECGViewer.Elements;
        var Scale = ECGViewer.Scale;
        var self = this;

        if (plotStatic === undefined) plotStatic = false;

        Elements.rhythmGridContainer.innerHTML = '';

        for (var leadId in State.chartInstances) {
            if (State.chartInstances[leadId]) State.chartInstances[leadId].destroy();
        }
        State.chartInstances = {};
        State.initialChartData = {};
        State.staticChartData = {};
        State.currentDataIndex = 0;
        State.chartWriteIndex = 0;

        var gridColsClass = 'grid-cols-1';
        if (leadsToPlot.length === 2) gridColsClass = 'grid-cols-1 md:grid-cols-2';
        else if (leadsToPlot.length >= 3) gridColsClass = 'grid-cols-1 md:grid-cols-3';
        Elements.rhythmGridContainer.className = 'grid ' + gridColsClass + ' gap-2 mt-4';

        var amplitudeScaleEl = document.querySelector('input[name="amplitudeScale"]:checked');
        var amplitudeScale = amplitudeScaleEl ? amplitudeScaleEl.value : 'standard';
        var mmPerMv = (amplitudeScale === 'compact') ? 5 : 10;
        var pixelsPerMm = 4;
        var pixelsPerMv = mmPerMv * pixelsPerMm;
        var minBaseHeight = 100;
        var paddingPixels = 50;

        leadsToPlot.forEach(function (leadID) {
            if (State.fullLeadData[leadID]) {
                var outerContainer = document.createElement('div');
                outerContainer.className = 'lead-chart-outer-container';

                var nameDisplay = document.createElement('div');
                nameDisplay.className = 'lead-name-display';
                nameDisplay.textContent = translate('leadLabel') + ' ' + leadID;
                outerContainer.appendChild(nameDisplay);

                var chartContainer = document.createElement('div');
                chartContainer.className = 'lead-chart-container';

                var rangeResult = Scale.calculateYAxisRange(State.fullLeadData[leadID]);
                var leadYMin = rangeResult.yMin;
                var leadYMax = rangeResult.yMax;

                var amplitudeMv = (leadYMax - leadYMin) / 1000;
                var calculatedHeight = Math.max(minBaseHeight, Math.round(amplitudeMv * pixelsPerMv));
                var totalHeight = calculatedHeight + paddingPixels;
                var maxHeight = 600;
                var finalHeight = Math.min(totalHeight, maxHeight);

                chartContainer.style.height = finalHeight + 'px';
                chartContainer.dataset.amplitudeMv = amplitudeMv;
                chartContainer.dataset.yMin = leadYMin;
                chartContainer.dataset.yMax = leadYMax;

                var canvas = document.createElement('canvas');
                canvas.id = 'ecgChart-' + leadID;
                chartContainer.appendChild(canvas);
                outerContainer.appendChild(chartContainer);
                Elements.rhythmGridContainer.appendChild(outerContainer);

                var leadSamples = State.fullLeadData[leadID];
                var displayPoints = State.displayPoints;
                var pointsToShow = Math.min(leadSamples.length, displayPoints);

                State.staticChartData[leadID] = new Array(displayPoints).fill(null);
                var staticSamplesSlice = leadSamples.slice(0, pointsToShow);
                for (var i = 0; i < staticSamplesSlice.length; i++) {
                    State.staticChartData[leadID][i] = staticSamplesSlice[i];
                }

                State.initialChartData[leadID] = new Array(displayPoints).fill(null);

                var initialLabels = [];
                for (var j = 0; j < displayPoints; j++) {
                    initialLabels.push(j / State.currentSampleRate);
                }

                var dataToPlotInitially = plotStatic ? State.staticChartData[leadID] : State.initialChartData[leadID];
                State.chartInstances[leadID] = self.plotInitialECGForLead(canvas, dataToPlotInitially, initialLabels, State.currentSampleRate, leadID, leadYMin, leadYMax);
            }
        });
    },

    /**
     * 处理显示更新
     */
    handleUpdateDisplay: function () {
        var State = ECGViewer.State;
        var Elements = ECGViewer.Elements;

        if (State.isMedianViewActive) return;

        ECGViewer.Animation.stopAnimation();

        var selectedLeadsToDisplay = [];
        document.querySelectorAll('input[name="selectedLeads"]:checked').forEach(function (checkbox) {
            selectedLeadsToDisplay.push(checkbox.value);
        });

        if (selectedLeadsToDisplay.length > 0) {
            this.initializeCharts(selectedLeadsToDisplay, true);
        } else {
            Elements.rhythmGridContainer.innerHTML = '<p class="col-span-full text-center text-gray-500 p-4">' + translate('infoNoRhythmDataToDisplay') + '</p>';
        }

        Elements.startPauseButton.disabled = selectedLeadsToDisplay.length === 0;
        Elements.startPauseButton.textContent = translate('startAnimation');
        State.isAnimationPaused = false;
        Elements.stopButton.disabled = true;
    },

    /**
     * 显示患者信息和测量值
     */
    displayPatientInfoAndMeasurements: function () {
        var State = ECGViewer.State;
        var Elements = ECGViewer.Elements;

        if (!Elements.ecgInfoContainer) return;
        Elements.ecgInfoContainer.innerHTML = '';
        Elements.ecgInfoContainer.classList.remove('hidden');

        var createInfoItem = function (labelKey, value, parent) {
            parent = parent || Elements.ecgInfoContainer;
            if (value !== null && value !== undefined && String(value).trim() !== '' && String(value).trim() !== 'N/A') {
                var div = document.createElement('div');
                div.className = 'info-item';
                var labelSpan = document.createElement('span');
                labelSpan.className = 'info-label';
                labelSpan.textContent = translate(labelKey) + ':';
                var valueSpan = document.createElement('span');
                valueSpan.className = 'info-value';
                valueSpan.textContent = String(value);
                div.appendChild(labelSpan);
                div.appendChild(valueSpan);
                parent.appendChild(div);
            }
        };

        createInfoItem('patientID', State.patientInfo.ID);
        createInfoItem('ventRate', State.ecgMeasurements.VentRate ? State.ecgMeasurements.VentRate + ' bpm' : 'N/A');
        createInfoItem('atrialRate', State.ecgMeasurements.AtrialRate ? State.ecgMeasurements.AtrialRate + ' bpm' : 'N/A');
        createInfoItem('prInterval', State.ecgMeasurements.PRInterval ? State.ecgMeasurements.PRInterval + ' ms' : 'N/A');
        createInfoItem('qrsDuration', State.ecgMeasurements.QRSDuration ? State.ecgMeasurements.QRSDuration + ' ms' : 'N/A');
        createInfoItem('qtInterval', State.ecgMeasurements.QTInterval ? State.ecgMeasurements.QTInterval + ' ms' : 'N/A');
        createInfoItem('qtc', State.ecgMeasurements.QTCorrected ? State.ecgMeasurements.QTCorrected + ' ms' : 'N/A');
        createInfoItem('pAxis', State.ecgMeasurements.PAxis ? State.ecgMeasurements.PAxis + '°' : 'N/A');
        createInfoItem('rAxis', State.ecgMeasurements.RAxis ? State.ecgMeasurements.RAxis + '°' : 'N/A');
        createInfoItem('tAxis', State.ecgMeasurements.TAxis ? State.ecgMeasurements.TAxis + '°' : 'N/A');

        if (State.sokolowV1S_uV != null || State.sokolowV5R_uV != null) {
            var v1s_mV = 'N/A';
            if (State.sokolowV1S_uV != null) v1s_mV = (Math.abs(State.sokolowV1S_uV) / 1000).toFixed(2) + ' mV';
            createInfoItem('v1sDepth', v1s_mV);

            var v5r_mV = 'N/A';
            if (State.sokolowV5R_uV != null) v5r_mV = (State.sokolowV5R_uV / 1000).toFixed(2) + ' mV';
            createInfoItem('v5rHeight', v5r_mV);

            if (State.sokolowV1S_uV != null && State.sokolowV5R_uV != null) {
                var sum_mV = ((Math.abs(State.sokolowV1S_uV) + State.sokolowV5R_uV) / 1000).toFixed(2);
                createInfoItem('sV1_rV5', sum_mV + ' mV');
            }
        }
    },

    /**
     * 填充导联选择复选框
     */
    populateLeadSelection: function () {
        var State = ECGViewer.State;
        var Config = ECGViewer.Config;
        var Elements = ECGViewer.Elements;
        var self = this;

        Elements.leadCheckboxGroup.innerHTML = '';
        Config.standardDisplayOrder.forEach(function (leadID) {
            var hasData = State.availableLeads.includes(leadID);
            var label = document.createElement('label');
            label.htmlFor = 'check-' + leadID;

            var checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = 'check-' + leadID;
            checkbox.value = leadID;
            checkbox.name = 'selectedLeads';
            checkbox.checked = hasData && Config.defaultLeads.includes(leadID);
            checkbox.disabled = !hasData;

            checkbox.addEventListener('change', function () {
                self.handleUpdateDisplay();
            });

            if (!hasData) {
                label.style.color = '#9ca3af';
                label.style.cursor = 'not-allowed';
            }

            label.appendChild(checkbox);
            label.appendChild(document.createTextNode(leadID));
            Elements.leadCheckboxGroup.appendChild(label);
        });

        var hasAnyRhythmData = Object.keys(State.fullLeadData).length > 0;
        Elements.selectAllLeadsButton.disabled = !hasAnyRhythmData;
        Elements.clearAllLeadsButton.disabled = !hasAnyRhythmData;
    }
};

// 便捷函数
function handleUpdateDisplay() {
    ECGViewer.Charts.handleUpdateDisplay();
}

function initializeCharts(leadsToPlot, plotStatic) {
    ECGViewer.Charts.initializeCharts(leadsToPlot, plotStatic);
}

function populateLeadSelection() {
    ECGViewer.Charts.populateLeadSelection();
}

function displayPatientInfoAndMeasurements() {
    ECGViewer.Charts.displayPatientInfoAndMeasurements();
}
