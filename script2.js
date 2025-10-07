        google.charts.load('current', { packages: ['corechart'] });

        async function drawChart() {
            try {
                const res = await fetch('http://localhost:8000/');
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

                const json = await res.json();
                console.log('API data:', json);

                if (!json.result) throw new Error('ไม่มี key result');
                if (!json.result.data) throw new Error('ไม่มี key data ใน result');
                if (!Array.isArray(json.result.data.data_detail)) throw new Error('data_detail ไม่ใช่ Array');

                const rawData = json.result.data.data_detail;

                const chartData = [['วันที่', 'อัตราแลกเปลี่ยน (บาท)']];
                rawData.forEach(item => {
                    const xValue = item.period || "ไม่ระบุ";
                    const yValue = parseFloat(item.rate) || 0;
                    chartData.push([xValue, yValue]);
                });

                const data = google.visualization.arrayToDataTable(chartData);

                const options = {
                    title: 'อัตราแลกเปลี่ยนเฉลี่ยบาทต่อดอลลาร์สหรัฐ (บาท)',
                    curveType: 'function',
                    legend: { position: 'bottom' }
                };

                const chart = new google.visualization.LineChart(document.getElementById('chart_div'));
                chart.draw(data, options);
            } catch (error) {
                console.error('Error loading or parsing data:', error);
                document.getElementById('chart_div').innerText = 'เกิดข้อผิดพลาด: ' + (error.message || error);
            }
        }


        google.charts.setOnLoadCallback(drawChart);