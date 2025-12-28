/**
 * ECGViewer - ECG网格绘制插件
 * Chart.js自定义插件：标准心电图网格
 */

window.ECGViewer = window.ECGViewer || {};
ECGViewer.Plugins = ECGViewer.Plugins || {};

ECGViewer.Plugins.ecgGridPlugin = {
    id: 'ecgGrid',
    beforeDatasetsDraw: function (chart) {
        var ctx = chart.ctx;
        var xAxis = chart.scales.x;
        var yAxis = chart.scales.y;
        var chartArea = chart.chartArea;

        if (!chartArea) return;

        ctx.save();

        // 标准心电图纸参数定义
        var msPerBigSquare = 200;
        var mVPerBigSquare = 0.5;
        var smallSquaresPerBigSquare = 5;

        var msPerSmallSquare = msPerBigSquare / smallSquaresPerBigSquare;
        var mVPerSmallSquare = mVPerBigSquare / smallSquaresPerBigSquare;

        var xRangeInMs = (xAxis.max - xAxis.min) * 1000;
        var yRangeInMv = (yAxis.max - yAxis.min) / 1000;

        var chartWidth = chartArea.right - chartArea.left;
        var chartHeight = chartArea.bottom - chartArea.top;

        var pixelsPerMs = chartWidth / xRangeInMs;
        var pixelsPerMv = chartHeight / yRangeInMv;

        var smallGridSizeXPx = msPerSmallSquare * pixelsPerMs;
        var smallGridSizeYPx = mVPerSmallSquare * pixelsPerMv;
        var smallGridSizePx = Math.min(smallGridSizeXPx, smallGridSizeYPx);

        var msPerSmallSquareActual = smallGridSizePx / pixelsPerMs;
        var mVPerSmallSquareActual = smallGridSizePx / pixelsPerMv;

        var timePerSmallGrid = msPerSmallSquareActual / 1000;
        var voltPerSmallGrid = mVPerSmallSquareActual * 1000;

        var timePerBigGrid = timePerSmallGrid * smallSquaresPerBigSquare;
        var voltPerBigGrid = voltPerSmallGrid * smallSquaresPerBigSquare;

        var minorGridColor = '#FFCCCC';
        var majorGridColor = '#FF9999';
        var minorGridWidth = 1;
        var majorGridWidth = 1.5;

        var xMinorStart = Math.floor(xAxis.min / timePerSmallGrid) * timePerSmallGrid;
        var yMinorStart = Math.floor(yAxis.min / voltPerSmallGrid) * voltPerSmallGrid;
        var xMajorStart = Math.floor(xAxis.min / timePerBigGrid) * timePerBigGrid;
        var yMajorStart = Math.floor(yAxis.min / voltPerBigGrid) * voltPerBigGrid;

        if (!isFinite(xMinorStart)) xMinorStart = xAxis.min;
        if (!isFinite(yMinorStart)) yMinorStart = yAxis.min;
        if (!isFinite(xMajorStart)) xMajorStart = xAxis.min;
        if (!isFinite(yMajorStart)) yMajorStart = yAxis.min;

        // 绘制小格子网格线
        ctx.strokeStyle = minorGridColor;
        ctx.lineWidth = minorGridWidth;

        for (var t = xMinorStart; t <= xAxis.max; t += timePerSmallGrid) {
            if (!isFinite(t)) continue;
            var x = xAxis.getPixelForValue(t);
            if (isFinite(x) && x >= chartArea.left && x <= chartArea.right) {
                ctx.beginPath();
                ctx.moveTo(x, chartArea.top);
                ctx.lineTo(x, chartArea.bottom);
                ctx.stroke();
            }
        }

        for (var v = yMinorStart; v <= yAxis.max; v += voltPerSmallGrid) {
            if (!isFinite(v)) continue;
            var y = yAxis.getPixelForValue(v);
            if (isFinite(y) && y >= chartArea.top && y <= chartArea.bottom) {
                ctx.beginPath();
                ctx.moveTo(chartArea.left, y);
                ctx.lineTo(chartArea.right, y);
                ctx.stroke();
            }
        }

        // 绘制大格子网格线
        ctx.strokeStyle = majorGridColor;
        ctx.lineWidth = majorGridWidth;

        for (var t2 = xMajorStart; t2 <= xAxis.max; t2 += timePerBigGrid) {
            if (!isFinite(t2)) continue;
            var x2 = xAxis.getPixelForValue(t2);
            if (isFinite(x2) && x2 >= chartArea.left && x2 <= chartArea.right) {
                ctx.beginPath();
                ctx.moveTo(x2, chartArea.top);
                ctx.lineTo(x2, chartArea.bottom);
                ctx.stroke();
            }
        }

        for (var v2 = yMajorStart; v2 <= yAxis.max; v2 += voltPerBigGrid) {
            if (!isFinite(v2)) continue;
            var y2 = yAxis.getPixelForValue(v2);
            if (isFinite(y2) && y2 >= chartArea.top && y2 <= chartArea.bottom) {
                ctx.beginPath();
                ctx.moveTo(chartArea.left, y2);
                ctx.lineTo(chartArea.right, y2);
                ctx.stroke();
            }
        }

        ctx.restore();
    }
};

// 注册插件
if (typeof Chart !== 'undefined') {
    Chart.register(ECGViewer.Plugins.ecgGridPlugin);
}
