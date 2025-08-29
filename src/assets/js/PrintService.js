import axios from 'axios';
import { getTitleName } from '@/assets/js/common';
import { printHTMLFooter, printHTML, printHeaderMSC0020, printHTMLMSC0030, printCalendarHeader, printHTMLMSE0040 } from '@/assets/js/gridcolumn';
import html2canvas from 'html2canvas';

export class PrintService {
    constructor(store, route) {
        this.store = store;
        this.route = route;
    }

    async printGridData(menu_id, grid_title, grid_url, grid_data, grid_columns, search_data) {
        // 실제 그리드 데이터가 props로 오면 우선 사용, 없으면 Vuex에서 가져오기
        let gridData = Array.isArray(grid_data) ? grid_data :
            (grid_data && Array.isArray(grid_data.body) ? grid_data.body :
            (Array.isArray(this.store.state.gridData_Y) ? this.store.state.gridData_Y :
            (this.store.state.gridData_Y && Array.isArray(this.store.state.gridData_Y.body) ? this.store.state.gridData_Y.body : [])));
        
        // 데이터가 없으면 서버에서 다시 가져오기
        if (!gridData || gridData.length === 0) {
            console.log('gridData가 비어있어서 서버에서 데이터를 가져옵니다.');
            if (!grid_url) {
                console.error('grid_url is undefined');
                throw new Error('인쇄할 데이터를 로드하는 데 실패했습니다.');
            }
            
            gridData = await this.fetchGridData(menu_id, grid_url);
        }
        
        // gridData가 배열이 아닐 경우 배열로 변환
        if (!Array.isArray(gridData)) {
            if (gridData && Array.isArray(gridData.data)) {
                gridData = gridData.data;
            } else {
                gridData = [];
            }
        }

        if (!gridData || gridData.length === 0) {
            throw new Error('인쇄할 데이터가 없습니다.');
        }

        // visible = 'true'인 컬럼만 필터링
        const visibleColumns = grid_columns.filter(col => col.visible !== false);
        
        // 메뉴명 가져오기
        let menuTitle = await getTitleName(menu_id, grid_title);
        
        // 검색 조건에서 조회년월 추출
        let searchMonth = this.extractSearchMonth(search_data);
        
        // 인쇄용 HTML을 store에서 받아와서 직접 인쇄
        const html = await this.store.dispatch('getPrintHtml', {
            gridData: gridData,
            columns: visibleColumns,
            title: menuTitle,
            gridTitle: grid_title,
            menu_id: menu_id,
            searchMonth: searchMonth
        });

        if (!html) {
            throw new Error('인쇄할 데이터가 없습니다.');
        }

        this.openPrintWindow(html);
    }

    async printCalendar() {
        const calendarDiv = document.getElementById('calendarDiv');
        if (!calendarDiv) {
            throw new Error('달력 영역을 찾을 수 없습니다.');
        }

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = calendarDiv.innerHTML;
        
        // 인쇄 시 .calendar-year(화살표+년도) 영역 제거
        const yearBar = tempDiv.querySelector('.calendar-year');
        if (yearBar) yearBar.remove();
        
        const calendarHTML = tempDiv.innerHTML;
        const yearInput = document.getElementById('yearInput');
        const yearText = yearInput ? yearInput.value : '';
        
        const printFooter = printHTMLFooter(this.menu_id);
        const printHTML = printCalendarHeader(yearText, calendarHTML, printFooter);
        
        this.openPrintWindow(printHTML);
    }

    async printChartAndGrid(menu_id, grid_title, grid_data, search_data) {
        console.log('차트+그리드 인쇄 시작');
        
        try {
            // 차트 영역 캡처
            const chartImage = await this.captureChart(menu_id);
            
            // 메뉴명 가져오기
            let menuTitle = await getTitleName(menu_id, grid_title);
            let printHTMLContent = '';
            
            // 검색 조건에서 조회년월 추출
            let searchMonth = this.extractSearchMonth(search_data);
            
            // 인쇄용 HTML 생성
            if (menu_id === 'MSC0030' || menu_id === 'MSD0020') {
                printHTMLContent = printHTMLMSC0030(menuTitle);
            } else if (menu_id === 'MSE0040' || menu_id === 'MSF0010') {
                printHTMLContent = printHTMLMSE0040(menuTitle);
            } else {
                printHTMLContent = printHTML(menu_id, menuTitle, grid_title, searchMonth);
            }

            // 차트 이미지 추가
            if (chartImage) {
                printHTMLContent += `
                    <div class="chart-section">
                        <img src="${chartImage}" alt="차트" class="chart-image" />
                    </div>
                `;
            }
            
            // 그리드 데이터 추가
            printHTMLContent += this.generateGridTable(menu_id, grid_data, searchMonth);
            
            printHTMLContent += printHTMLFooter(menu_id);
            
            // 인쇄 창 열기
            this.openPrintWindow(printHTMLContent);
            
        } catch (error) {
            console.error('차트+그리드 인쇄 오류:', error);
            throw new Error('인쇄 처리 중 오류가 발생했습니다.');
        }
    }

    async printHeaderTwoLines(menu_id, grid_title, grid_url, grid_data, grid_columns, search_data) {
        console.log('헤더 두 줄 인쇄 시작');
        
        let gridData = await this.getGridData(grid_data, grid_url, menu_id);
        
        if (!gridData || gridData.length === 0) {
            throw new Error('인쇄할 데이터가 없습니다.');
        }

        // 메뉴명 가져오기
        let menuTitle = await getTitleName(menu_id, grid_title);
        
        // 메뉴별 헤더 HTML 생성
        let printHTMLContent;
        let searchMonth = this.extractSearchMonth(search_data);

        if (menu_id === 'MSC0020') {
            printHTMLContent = printHeaderMSC0020(menuTitle, grid_title);
        } else {
            printHTMLContent = printHTML(menu_id, menuTitle, grid_title, searchMonth);
        }

        // 데이터 행 추가
        printHTMLContent += this.generateDataRows(menu_id, gridData);
        
        // 푸터 추가
        printHTMLContent += printHTMLFooter(menu_id);
        
        this.openPrintWindow(printHTMLContent);
    }

    // 헬퍼 메서드들
    async fetchGridData(menu_id, grid_url) {
        let searchParams = { ...this.store.state.searchData[menu_id] };
        
        // TYPE: 'Q' 강제 추가 (특정 메뉴들)
        if (['MDA0020', 'MDD0010', 'MMG0020', 'QMA0010', 'MME0020'].includes(menu_id)) {
            searchParams.TYPE = 'Q';
        }
        
        // undefined 값 필터링
        const cleanSearchParams = {};
        Object.keys(searchParams).forEach(key => {
            if (searchParams[key] !== undefined && searchParams[key] !== null && searchParams[key] !== '') {
                cleanSearchParams[key] = searchParams[key];
            }
        });
        
        const params = {
            ...cleanSearchParams,
            CMPNY_ID: this.route.params.cmpny_id || '',
            MENU_ID: menu_id || ''
        };
        
        if (!params.CMPNY_ID) {
            throw new Error('회사 정보가 없습니다.');
        }

        const response = await axios.get(grid_url, { params });
        return Array.isArray(response.data.body) ? response.data.body : [];
    }

    async getGridData(grid_data, grid_url, menu_id) {
        let gridData = [];
        
        // 1. props로 전달된 grid_data 확인
        if (grid_data && Array.isArray(grid_data) && grid_data.length > 0) {
            gridData = grid_data;
        } else if (grid_data && grid_data.body && Array.isArray(grid_data.body) && grid_data.body.length > 0) {
            gridData = grid_data.body;
        }
        // 2. Vuex store에서 가져오기
        else if (this.store.state.gridData_Y && Array.isArray(this.store.state.gridData_Y) && this.store.state.gridData_Y.length > 0) {
            gridData = this.store.state.gridData_Y;
        } else if (this.store.state.gridData_Y && this.store.state.gridData_Y.body && Array.isArray(this.store.state.gridData_Y.body) && this.store.state.gridData_Y.body.length > 0) {
            gridData = this.store.state.gridData_Y.body;
        }
        
        // 데이터가 없으면 서버에서 다시 가져오기
        if (!gridData || gridData.length === 0) {
            gridData = await this.fetchGridData(menu_id, grid_url);
        }
        
        // gridData가 배열이 아닐 경우 배열로 변환
        if (!Array.isArray(gridData)) {
            if (gridData && Array.isArray(gridData.data)) {
                gridData = gridData.data;
            } else {
                gridData = [];
            }
        }

        return gridData;
    }

    extractSearchMonth(search_data) {
        if (!search_data) return '';
        
        if (search_data.MONTH) {
            const monthValue = search_data.MONTH;
            if (monthValue && monthValue.includes('-')) {
                const [year, month] = monthValue.split('-');
                return `${year}년 ${month}월`;
            }
        } else if (search_data.SEARCH_YEAR) {
            const year = search_data.SEARCH_YEAR;
            return `${year}년`;
        } else if (search_data.PLAN_YM) {
            const monthValue = search_data.PLAN_YM;
            if (monthValue && monthValue.includes('-')) {
                const [year, month] = monthValue.split('-');
                return `${year}년 ${month}월`;
            }
        }
        
        return '';
    }

    async captureChart(menu_id) {
        let chartContainer = null;
        
        if (menu_id === 'MSE0040') {
            chartContainer = document.getElementById('chartCombiContainer');
        } else if (menu_id === 'MSF0010') {
            chartContainer = document.getElementById('yieldChartContainer');
        } else {
            chartContainer = document.getElementById('chartContainer');
        }
        
        if (!chartContainer) {
            await new Promise(resolve => setTimeout(resolve, 500));
            chartContainer = document.getElementById(menu_id === 'MSE0040' ? 'chartCombiContainer' : 
                                                   menu_id === 'MSF0010' ? 'yieldChartContainer' : 'chartContainer');
        }
        
        if (chartContainer) {
            const svg = chartContainer.querySelector('svg');
            if (svg) {
                const svgData = new XMLSerializer().serializeToString(svg);
                const svgBlob = new Blob([svgData], {type: 'image/svg+xml'});
                return URL.createObjectURL(svgBlob);
            } else {
                const canvas = await html2canvas(chartContainer, {
                    scale: 2,
                    backgroundColor: '#fff',
                    useCORS: true,
                    allowTaint: true
                });
                return canvas.toDataURL('image/png');
            }
        }
        
        return null;
    }

    generateGridTable(menu_id, gridData, searchMonth) {
        if (!gridData || gridData.length === 0) return '';
        
        const totalCount = gridData.length;
        let tableHTML = '';
        
        if (menu_id === 'MSC0030' || menu_id === 'MSD0020') {
            tableHTML = this.generateInspectionTable(gridData, totalCount);
        } else if (menu_id === 'MSE0040' || menu_id === 'MSF0010') {
            tableHTML = this.generateMTBFTable(menu_id, gridData, totalCount, searchMonth);
        }
        
        return tableHTML;
    }

    generateInspectionTable(gridData, totalCount) {
        let totalInspection = 0;
        let totalPass = 0;
        let totalFail = 0;
        
        let tableHTML = `
            <div class="grid-section">
                <h3>검사현황 상세 (총 ${totalCount}건)</h3>
                <table class="print-table">
                    <thead>
                        <tr>
                            <th>No.</th>
                            <th>프로젝트</th>
                            <th>프로젝트명</th>
                            <th>검사유형</th>
                            <th>공정번호</th>
                            <th>공정명</th>
                            <th>검사총건수</th>
                            <th>합격건수</th>
                            <th>불합격건수</th>
                            <th>합격률(%)</th>
                            <th>비고</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        gridData.forEach((row, index) => {
            const inspectionQty = parseInt(row.PRSEC_QY) || 0;
            const passCnt = parseInt(row.PASS_CNT) || 0;
            const failCnt = parseInt(row.FAIL_CNT) || 0;
            
            totalInspection += inspectionQty;
            totalPass += passCnt;
            totalFail += failCnt;
            
            tableHTML += `
                <tr>
                    <td style="text-align: center;">${index + 1}</td>
                    <td>${row.PRJCT_NO || ''}</td>
                    <td>${row.PRJCT_NM || ''}</td>
                    <td>${row.PRSEC_TY_NM || ''}</td>
                    <td>${row.PROCS_NO || ''}</td>
                    <td>${row.PROCS_NM || ''}</td>
                    <td style="text-align: right;">${inspectionQty.toLocaleString()}</td>
                    <td style="text-align: right;">${passCnt.toLocaleString()}</td>
                    <td style="text-align: right;">${failCnt.toLocaleString()}</td>
                    <td style="text-align: right;">${row.PASS_RATE || 0}%</td>
                    <td>${row.RM || ''}</td>
                </tr>
            `;
        });
        
        const totalPassRate = totalInspection > 0 ? Math.round((totalPass / totalInspection) * 100) : 0;
        
        tableHTML += `
                    </tbody>
                    <tfoot>
                        <tr style="background-color: #f8f9fa; font-weight: bold;">
                            <td style="text-align: center;">합계</td>
                            <td colspan="5">총 ${totalCount}건</td>
                            <td style="text-align: right;">${totalInspection.toLocaleString()}</td>
                            <td style="text-align: right;">${totalPass.toLocaleString()}</td>
                            <td style="text-align: right;">${totalFail.toLocaleString()}</td>
                            <td style="text-align: right;">${totalPassRate}%</td>
                            <td></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `;
        
        return tableHTML;
    }

    generateMTBFTable(menu_id, gridData, totalCount, searchMonth) {
        const formatNumber = (value) => {
            if (value === null || value === undefined || value === '') {
                return '';
            }
            if (value === '합계') {
                return value;
            }
            const numValue = parseFloat(value);
            if (isNaN(numValue)) {
                return value;
            }
            return numValue.toLocaleString('ko-KR');
        };
        
        let tableHTML = `
            <div class="grid-section">
                <h3>${menu_id === 'MSE0040' ? 'MTBF/MTTR 현황 상세' : '수율 및 성과 현황 상세'} (총 ${totalCount}건, ${searchMonth})</h3>
                <table class="print-table">
                    <thead>
                        <tr>`;
        
        if (menu_id === 'MSE0040') {
            tableHTML += `
                <th>No.</th>
                <th>장비명</th>
                <th>구분</th>
                <th>1월</th>
                <th>2월</th>
                <th>3월</th>
                <th>4월</th>
                <th>5월</th>
                <th>6월</th>
                <th>7월</th>
                <th>8월</th>
                <th>9월</th>
                <th>10월</th>
                <th>11월</th>
                <th>12월</th>
                <th>비고</th>
            `;
        } else if (menu_id === 'MSF0010') {
            tableHTML += `
                <th>자재코드</th>
                <th>자재명</th>
                <th>구분</th>
            `;
            for (let i = 1; i <= 31; i++) {
                tableHTML += `<th>${i}</th>`;
            }
        }
        
        tableHTML += `
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        gridData.forEach((row, index) => {
            if (menu_id === 'MSE0040') {
                tableHTML += `
                    <tr>
                        <td style="text-align: center;">${index + 1}</td>
                        <td>${row['장비명'] || ''}</td>
                        <td>${row['자재명'] || ''}</td>
                        <td>${row['구분'] || ''}</td>
                `;
                for (let i = 1; i <= 12; i++) {
                    tableHTML += `<td style="text-align: right;">${formatNumber(row[`${i}월`])}</td>`;
                }
                tableHTML += `<td>${row['비고'] || ''}</td></tr>`;
            } else if (menu_id === 'MSF0010') {
                tableHTML += `
                    <tr>
                        <td>${row['MTRIL_CODE'] || ''}</td>
                        <td>${row['MTRIL_NM'] || ''}</td>
                        <td>${row['GUBUN'] || ''}</td>
                `;
                for (let i = 1; i <= 31; i++) {
                    tableHTML += `<td style="text-align: right;">${formatNumber(row[i.toString()])}</td>`;
                }
                tableHTML += `</tr>`;
            }
        });
        
        tableHTML += `
                    </tbody>
                </table>
            </div>
        `;
        
        return tableHTML;
    }

    generateDataRows(menu_id, gridData) {
        let rowsHTML = '';
        
        if (menu_id === 'MSB0020') {
            gridData.forEach(row => {
                rowsHTML += '<tr>';
                rowsHTML += `<td>${row.CUR_YM || ''}</td>`;
                rowsHTML += `<td>${row.CMPNY_NM || ''}</td>`;
                rowsHTML += `<td>${row.MTRIL_CODE || ''}</td>`;
                rowsHTML += `<td>${row.MTRIL_NM || ''}</td>`;
                
                const seValue = row.SE || '';
                if (seValue === '결품예상') {
                    rowsHTML += `<td style="color: red;">${seValue}</td>`;
                } else if (seValue === '업체납품계획') {
                    rowsHTML += `<td style="color: blue;">${seValue}</td>`;
                } else {
                    rowsHTML += `<td>${seValue}</td>`;
                }
                
                const totalValue = row.TOTAL_PLAN_QY || 0;
                rowsHTML += `<td style="text-align: right;">${totalValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                
                for (let i = 1; i <= 31; i++) {
                    const dayKey = `DAY_${String(i).padStart(2, '0')}`;
                    const dayValue = row[dayKey] || 0;
                    
                    if (seValue === '결품예상') {
                        rowsHTML += `<td style="text-align: right; color: red;">${dayValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                    } else if (seValue === '업체납품계획') {
                        rowsHTML += `<td style="text-align: right; color: blue;">${dayValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                    } else {
                        rowsHTML += `<td style="text-align: right;">${dayValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                    }
                }
                rowsHTML += '</tr>';
            });
        } else if (menu_id === 'MSC0020') {
            gridData.forEach(row => {
                rowsHTML += '<tr>';
                rowsHTML += `<td>${row.PRJCT_NM || ''}</td>`;
                rowsHTML += `<td>${row.PROCS_NM || ''}</td>`;
                rowsHTML += `<td>${row.MTRIL_CODE || ''}</td>`;
                rowsHTML += `<td>${row.MTRIL_NM || ''}</td>`;
                
                const planQty = row.PLAN_QY || 0;
                const prodQty = row.PRDCTN_QY || 0;
                const defectQty = row.BADN_QY || 0;
                
                rowsHTML += `<td style="text-align: right;">${planQty.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                rowsHTML += `<td style="text-align: right;">${prodQty.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                rowsHTML += `<td style="text-align: right;">${defectQty.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                
                const progressRate = row.PROGRS_RT || 0;
                rowsHTML += `<td style="text-align: right;">${progressRate}</td>`;
                rowsHTML += '</tr>';
            });
        } else if (menu_id === 'MSB0010') {
            gridData.forEach(row => {
                rowsHTML += '<tr>';
                rowsHTML += `<td>${row.PRJCT_NO || ''}</td>`;
                rowsHTML += `<td>${row.PRJCT_NM || ''}</td>`;
                rowsHTML += `<td>${row.ORDER_DE || ''}</td>`;
                rowsHTML += `<td>${row.CMPNY_NM || ''}</td>`;
                rowsHTML += `<td>${row.ORDER_NO || ''}</td>`;
                rowsHTML += `<td>${row.MTRIL_ID || ''}</td>`;
                rowsHTML += `<td>${row.MTRIL_NM || ''}</td>`;
                rowsHTML += `<td style="text-align: right;">${(row.ORDER_QTY || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                rowsHTML += `<td style="text-align: right;">${(row.WRHOUSNG_QTY || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                rowsHTML += `<td>${row.WRHOUSNG_PREARNGE_DE || ''}</td>`;
                
                const planQty = row.ORDER_QY || 0;
                const prodQty = row.PRDCTN_QY || 0;
                const defectQty = row.WRHOUSNG_QY || 0;
                let misQty = 0;
                if (planQty > defectQty) {
                    misQty = planQty - defectQty;
                }
                
                rowsHTML += `<td style="text-align: right;">${planQty.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                rowsHTML += `<td style="text-align: right;">${prodQty.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                rowsHTML += `<td style="text-align: right;">${defectQty.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                rowsHTML += `<td style="text-align: right;">${misQty.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>`;
                
                const progressRate = row.PROGRS_RT || 0;
                rowsHTML += `<td style="text-align: right;">${progressRate}</td>`;
                rowsHTML += '</tr>';
            });
        }
        
        return rowsHTML;
    }

    openPrintWindow(html) {
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            throw new Error('팝업 차단을 해제해주세요.');
        }
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    }

    // PrintHtmlGenerator의 generatePrintHtml 메서드 통합
    async generatePrintHtml({ gridData, columns, title, gridTitle, menu_id }) {
        // BC 상태 업데이트
        this.store.commit('setBC', { TYPE: 'P', DT: new Date() });
        console.log('-----------4444444444444444444444444444 :') 
        
        // gridData가 배열이면 그대로 사용, 아니면 body 속성에서 추출
        let actualGridData = Array.isArray(gridData) ? gridData : (gridData && Array.isArray(gridData.body) ? gridData.body : []);

        console.log('-----------actualGridData :'+actualGridData + ":    gridData   :"+ gridData) 
        
        // columns가 배열이 아니면 빈 배열로 처리
        columns = Array.isArray(columns) ? columns : [];
        console.log('-----------columns :'+columns) 
        
        if (!actualGridData.length) {
            console.error('gridData is empty:', gridData);
            alert('인쇄할 데이터가 올바르지 않습니다.');
            return '';
        }
        if (!columns.length) {
            console.error('columns is empty:', columns);
            alert('컬럼 정보가 올바르지 않습니다.');
            return '';
        }

        // 인쇄 로그 기록
        const userinfo = JSON.parse(sessionStorage.getItem("userInfo"));
        const printTitleWithUser = `인쇄자 ID: ${userinfo.emplyr_id} / 인쇄자명: ${userinfo.user_nm || userinfo.emplyr_nm || ''}`;
        
        try {
            await axios.post(`http://${this.store.state.Hostname}:${this.store.state.SupplyGatewayPort}/common/SMB0010`, {
                CMPNY_ID: userinfo.cmpny_id,
                EMPLYR_ID: userinfo.emplyr_id,
                MENU_ID: menu_id,
                TYPE: 'P',
                EMPLYR_CONECT_IP: userinfo.client_ip
            });
            this.store.commit('setlogStatus', "success");
        } catch (error) {
            console.error('Print log error:', error);
            this.store.commit('setlogStatus', "fail");
        }

        // 동적 HTML 생성
        const printTitle = title && title.trim() ? title : (menu_id || '제목');
        
        let html = `
            <html>
                <head>
                    <title>${printTitle}</title>
                    <style>
                        @media print {
                            .print-header-top {
                                position: fixed;
                                top: 0;
                                left: 0;
                                width: 100vw;
                                background: #fffbe7;
                                color: #222;
                                font-weight: bold;
                                font-size: 14px;
                                z-index: 2000;
                                padding: 6px 0 6px 12px;
                                box-sizing: border-box;
                            }
                            body {
                                margin-top: 32px;
                            }
                            .print-table {
                                width: 100%;
                                border-collapse: collapse;
                            }
                            .print-table thead {
                                display: table-header-group;
                            }
                            .print-table th, .print-table td {
                                border: 1px solid #ddd;
                                padding: 10px;
                                text-align: center;
                            }
                            .print-table th {
                                background-color: #fffbe7 !important;
                                font-weight: bold;
                                font-size: 13px;
                            }
                            .print-table th[colspan] {
                                background-color: #fffbe7 !important;
                                font-weight: bold;
                                font-size: 13px;
                                border: 1px solid #ddd;
                                text-align: center;
                                padding: 10px;
                            }
                            .print-header-flex {
                                display: flex;
                                justify-content: space-between;
                                align-items: center;
                                width: 100%;
                            }
                            .print-header-left {
                                font-size: 13px;
                                font-weight: bold;
                                flex: 1;
                                text-align: left;
                            }
                            .print-header-center {
                                font-size: 13px;
                                font-weight: bold;
                                flex: 1;
                                text-align: center;
                            }
                            .print-header-right {
                                font-size: 13px;
                                color: #888;
                                flex: 1;
                                text-align: right;
                                font-weight: normal;
                            }
                            .print-page-number:after {
                                content: counter(page) "/" counter(pages);
                                font-size: 13px;
                                color: #222;
                                margin-left: 8px;
                            }
                            @page {
                                counter-increment: page;
                            }
                        }
                    </style>
                </head>
                <body>
                    <table class="print-table">
                        <thead>
                            <tr>
                                <th colspan="${columns.length}">
                                    <div class="print-header-flex">
                                        <span class="print-header-left">${gridTitle}</span>
                                        <span class="print-header-right">${printTitleWithUser}</span>
                                    </div>
                                </th>
                            </tr>
                            <tr>
        `;

        // 컬럼 헤더 생성 (컬럼 그룹 처리 포함)
        columns.forEach(col => {
            if (col.columns && Array.isArray(col.columns)) {
                col.columns.forEach(subCol => {
                    html += `<th>${col.title} - ${subCol.title}</th>`;
                });
            } else {
                html += `<th>${col.title}</th>`;
            }
        });
        html += '</tr></thead><tbody>';

        // 데이터 행 생성
        actualGridData.forEach(item => {
            html += '<tr>';
            columns.forEach(col => {
                if (col.columns && Array.isArray(col.columns)) {
                    col.columns.forEach(subCol => {
                        html += `<td>${item[subCol.field] || ''}</td>`;
                    });
                } else {
                    html += `<td>${item[col.field] || ''}</td>`;
                }
            });
            html += '</tr>';
        });

        html += `
                        </tbody>
                    </table>
                </body>
            </html>
        `;
        return html;
    }
} 