import { getExcelFileName } from '@/assets/js/common';
import ExcelJS from 'exceljs';
import { jsPDF } from 'jspdf';
import { saveAs } from 'file-saver';
import html2canvas from 'html2canvas';

export class ExportService {
    constructor() {
        // 생성자에서 필요한 초기화 작업
    }

    async downloadCalendarExcel() {
        const calendarDiv = document.getElementById('calendarDiv');
        if (!calendarDiv) {
            throw new Error('달력 영역을 찾을 수 없습니다.');
        }

        const yearInput = document.getElementById('yearInput');
        const yearText = yearInput ? yearInput.value : '';
        const userinfo = JSON.parse(sessionStorage.getItem("userInfo"));
        const cmpnyId = userinfo?.cmpny_id || 'COMPANY';

        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Calendar');

        // 1. 년도 제목 (A1~AE1 병합, 가운데, 18px)
        sheet.mergeCells('A1:AE1');
        sheet.getCell('A1').value = `${yearText}년 달력`;
        sheet.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };
        sheet.getCell('A1').font = { size: 18, bold: true };

        let rowIdx = 3; // 1-based, 2는 빈줄

        // 2. 각 월별 표 (1~4, 5~8, 9~12월을 가로 4개씩 한 줄에 배치)
        const monthCards = calendarDiv.querySelectorAll('.month-card');
        for (let group = 0; group < 3; group++) {
            let startMonth = group * 4;
            for (let m = 0; m < 4; m++) {
                const card = monthCards[startMonth + m];
                if (!card) continue;
                
                // 월 제목 (병합, 가운데, 14px)
                const colStart = m * 8 + 1;
                const colEnd = colStart + 6;
                sheet.mergeCells(rowIdx, colStart, rowIdx, colEnd);
                const monthName = card.querySelector('.month-header')?.innerText || '';
                sheet.getCell(rowIdx, colStart).value = monthName;
                sheet.getCell(rowIdx, colStart).alignment = { horizontal: 'center', vertical: 'middle' };
                sheet.getCell(rowIdx, colStart).font = { size: 14, bold: true };
            }
            rowIdx++;
            
            // 요일 행
            for (let m = 0; m < 4; m++) {
                const colStart = m * 8 + 1;
                const days = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
                days.forEach((d, i) => {
                    const cell = sheet.getCell(rowIdx, colStart + i);
                    cell.value = d;
                    cell.font = { 
                        bold: true, 
                        color: i === 0 ? { argb: 'FFE53935' } : i === 6 ? { argb: 'FF1976D2' } : undefined 
                    };
                    cell.alignment = { horizontal: 'center', vertical: 'middle' };
                    cell.border = { 
                        top: {style:'thin'}, 
                        left: {style:'thin'}, 
                        right: {style:'thin'}, 
                        bottom: {style:'thin'} 
                    };
                });
            }
            rowIdx++;
            
            // 날짜 행 (최대 6주)
            for (let week = 0; week < 6; week++) {
                for (let m = 0; m < 4; m++) {
                    const card = monthCards[startMonth + m];
                    if (!card) continue;
                    const colStart = m * 8 + 1;
                    const dateCells = Array.from(card.querySelectorAll('.dates-grid .date-cell'));
                    const weekCells = dateCells.slice(week * 7, week * 7 + 7);
                    weekCells.forEach((cellEl, j) => {
                        const cell = sheet.getCell(rowIdx, colStart + j);
                        cell.value = cellEl ? cellEl.innerText.trim() : '';
                        cell.alignment = { horizontal: 'center', vertical: 'middle' };
                        cell.border = { 
                            top: {style:'thin'}, 
                            left: {style:'thin'}, 
                            right: {style:'thin'}, 
                            bottom: {style:'thin'} 
                        };
                        if (j === 0) cell.font = { color: { argb: 'FFE53935' } };
                        if (j === 6) cell.font = { color: { argb: 'FF1976D2' } };
                        if (cellEl && cellEl.classList.contains('holiday')) {
                            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAEA' } };
                            cell.font = { ...cell.font, color: { argb: 'FFE53935' }, bold: true };
                        }
                    });
                }
                rowIdx++;
            }
            
            // 메모(휴일) 행 - 3줄까지 확장
            for (let m = 0; m < 4; m++) {
                const card = monthCards[startMonth + m];
                if (!card) continue;
                const colStart = m * 8 + 1;
                const memoText = card.querySelector('.memo-box')?.innerText || '';
                
                // 메모 텍스트를 줄바꿈으로 분리
                const memoLines = memoText.split('\n').filter(line => line.trim());
                
                // 최대 3줄까지 처리
                for (let lineIdx = 0; lineIdx < 3; lineIdx++) {
                    const currentRow = rowIdx + lineIdx;
                    sheet.mergeCells(currentRow, colStart, currentRow, colStart + 6);
                    const lineText = memoLines[lineIdx] || '';
                    sheet.getCell(currentRow, colStart).value = lineText;
                    sheet.getCell(currentRow, colStart).font = { size: 10, color: { argb: 'FF888888' } };
                    sheet.getCell(currentRow, colStart).alignment = { horizontal: 'left', vertical: 'middle' };
                }
            }
            rowIdx += 3; // 3줄 사용
            rowIdx++; // 그룹별 빈줄
        }
        
        // 열 너비 조정
        for (let i = 1; i <= 32; i++) sheet.getColumn(i).width = 6;
        
        // 파일 저장
        const fileName = await getExcelFileName(cmpnyId, yearText);
        const buf = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buf]), fileName);
    }

    async generateAndDownloadPDF() {
        const userinfo = JSON.parse(sessionStorage.getItem("userInfo"));
        const cmpnyId = userinfo?.cmpny_id || 'COMPANY';
        const yearInput = document.getElementById('yearInput');
        const selectedYear = yearInput ? yearInput.value : new Date().getFullYear();
        
        // 회사명_년도.pdf 파일명 생성
        let fileName = await getExcelFileName(cmpnyId, selectedYear);
        fileName = fileName.replace(/\.xlsx$/i, '.pdf');

        const calendarDiv = document.getElementById('calendarDiv');
        if (!calendarDiv) {
            throw new Error('달력 영역을 찾을 수 없습니다.');
        }

        // PDF 저장 시 년도 input에 pdf-export 클래스를 실제 DOM이 아닌 복제본에만 적용
        const options = {
            scale: 2,
            backgroundColor: '#fff',
            onclone: (clonedDoc) => {
                const clonedYearInput = clonedDoc.querySelector('.year-input input');
                if (clonedYearInput) {
                    clonedYearInput.style.marginTop = '0px';
                }
                // 년도와 화살표를 위로 올리기
                const clonedCalendarYear = clonedDoc.querySelector('.calendar-year');
                if (clonedCalendarYear) {
                    clonedCalendarYear.style.marginTop = '-10px';
                }
                // 월별 그룹 간격 넓히기
                const clonedCalendarGrid = clonedDoc.querySelector('.calendar-grid');
                if (clonedCalendarGrid) {
                    clonedCalendarGrid.style.rowGap = '8px';
                }
                // PDF 상단 여백 추가
                const clonedCalendarDiv = clonedDoc.querySelector('#calendarDiv');
                if (clonedCalendarDiv) {
                    clonedCalendarDiv.style.marginTop = '20px';
                    clonedCalendarDiv.style.paddingTop = '10px';
                }
            }
        };

        const canvas = await html2canvas(calendarDiv, options);
        const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
        const imgData = canvas.toDataURL('image/png');
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = pageWidth;
        const imgHeight = canvas.height * (imgWidth / canvas.width);
        
        if (imgHeight > pageHeight) {
            const scale = pageHeight / imgHeight;
            const scaledWidth = imgWidth * scale;
            const x = (pageWidth - scaledWidth) / 2;
            const y = 10; // 상단 여백 10mm 추가
            pdf.addImage(imgData, 'PNG', x, y, scaledWidth, pageHeight - 20, undefined, 'FAST');
        } else {
            const x = (pageWidth - imgWidth) / 2;
            const y = 10; // 상단 여백 10mm 추가
            pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight, undefined, 'FAST');
        }
        
        // PDF에는 인쇄자 정보(footer) 추가하지 않음
        pdf.save(fileName);
    }

    async downloadGridExcel(gridData, columns, fileName) {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Data');

        // 헤더 추가
        const headers = columns.map(col => col.title);
        sheet.addRow(headers);

        // 데이터 추가
        gridData.forEach(row => {
            const rowData = columns.map(col => row[col.field] || '');
            sheet.addRow(rowData);
        });

        // 열 너비 자동 조정
        columns.forEach((col, index) => {
            const column = sheet.getColumn(index + 1);
            column.width = Math.max(col.title.length, 15);
        });

        // 파일 저장
        const buf = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buf]), fileName);
    }

    async downloadGridPDF(gridData, columns, fileName) {
        // 그리드 데이터를 PDF로 변환하는 로직
        const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
        
        // PDF 생성 로직 구현
        // (실제 구현은 그리드 데이터의 복잡도에 따라 달라질 수 있음)
        
        pdf.save(fileName);
    }

    // CalendarHtmlGenerator의 generateCalendar 메서드 통합
    generateCalendar({ year, mouseenterData, monthMemoData, today }) {
        const style = `
            <style>
                .calendar-year {
                    font-size: 24px;
                    font-weight: bold;
                    text-align: center;
                    margin-bottom: 8px;
                    background: #fff;
                    padding: 2px 0 2px 0;
                    position: relative;
                    height: 36px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .calendar-year .arrow { cursor: pointer; font-size: 22px; font-weight: bold; padding: 0 16px; user-select: none; }
                .calendar-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px 4px; margin: 0 8px 8px 8px; row-gap: 2px; }
                .month-card { background: #fff; border: 1px solid #ddd; border-radius: 8px; box-shadow: 0 1px 4px rgba(0,0,0,0.04); padding: 0 0 2px 0; display: flex; flex-direction: column; min-width: 180px; min-height: 180px; height: auto; overflow: visible; }
                .month-header { background: #aefbe7; border-radius: 8px 8px 0 0; padding: 6px 0 4px 0; text-align: center; font-size: 14px; font-weight: bold; letter-spacing: 0.5px; margin-bottom: 0; }
                .days-row { display: flex; background: #fff; border-bottom: 1px solid #eee; }
                .days-row div { flex: 1; font-weight: bold; color: #222; padding: 2px 0; font-size: 11px; }
                .days-row div:first-child, .days-row div:last-child { color: #f44336; }
                .dates-grid { display: flex; flex-wrap: wrap; flex-grow: 1; overflow: visible; row-gap: 0; margin-bottom: 0; background: #f7f7f7; }
                .date-cell { width: 14.28%; height: 24px; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #222; background: #f7f7f7; border-radius: 2px; margin-bottom: 1px; }
                .date-cell.sunday { color: #e53935 !important; }
                .date-cell.saturday { color: #f44336; }
                .date-cell#now { background: #ffe082; font-weight: bold; }
                .date-cell.off { color: #bbb; }
                .memo-box { margin: 2px 8px 0 8px; border: 1px solid #cce3e3; border-radius: 4px; background: #f6fcfc; min-height: 60px; max-height: 60px; height: 60px; display: block; padding: 4px 6px; font-size: 12px; color: #222; box-sizing: border-box; flex-shrink: 0; overflow-y: auto; font-weight: 600; line-height: 1.35; }
                .year-input { cursor: pointer; padding: 4px 8px; border-radius: 4px; transition: background-color 0.2s; background: #fff; }
                .year-input:hover { background-color: #f5f5f5; }
                .year-input input { background: #fff; border: none; outline: none; font-size: 18px; font-weight: bold; text-align: center; width: 80px; border-radius: 4px; padding: 2px 4px; }
                .date-cell.holiday {
                    background: #ffeaea !important;
                    color: #e53935 !important;
                    font-weight: bold;
                    border-radius: 4px;
                }
                .date-cell {
                    background: #f7f7f7;
                }
                .date-cell.off {
                    background: #fff !important;
                }
            </style>
        `;
        
        const mArr = ["January", "February", "March" ,"April" ,"May" ,"June" ,"July" ,"August" ,"September" ,"October" ,"November" ,"December" ];
        let text = style + `<div class="calendar-year">
            <span class="arrow" id="prevYear">◀</span>
            <span class="year-input" id="yearDisplay"><input type="number" id="yearInput" value="${year}" style="background:#fff;" /></span>
            <span class="arrow" id="nextYear">▶</span>
        </div><div class="calendar-grid">`;
        
        for (let month = 1; month <= 12; month++) {
            text += '<div class="month-card">';
            // 월 헤더
            text += `<div class="month-header">${mArr[month-1]}</div>`;
            // 요일 헤더
            text += '<div class="days-row">';
            ["SUN","MON","TUE","WED","THU","FRI","SAT"].forEach((d) => {
                text += `<div>${d}</div>`;
            });
            text += '</div>';
            // 날짜 그리드
            text += '<div class="dates-grid">';
            // 날짜 계산
            const firstDay = new Date(year, month - 1, 1).getDay();
            let daysInMonth = (month == 2 ? (year % 4 || (year % 100 == 0 && year % 400) ? 28 : 29) : (month == 4 || month == 6 || month == 9 || month == 11 ? 30 : 31));
            // 빈칸 (while문으로 변경)
            let empty = 0;
            while (empty < firstDay) {
                text += '<div class="date-cell off"></div>';
                empty++;
            }
            // 날짜
            let d1 = firstDay;
            // 날짜 셀 렌더링 부분(휴일 아닌 날짜는 검정색, 휴일은 빨간색)
            for (let dateNum = 1; dateNum <= daysInMonth; dateNum++) {
                const fullDay = year + "" + (month < 10 ? "0" + month : month) + "" + (dateNum < 10 ? "0" + dateNum : dateNum);
                let cellClass = "date-cell";
                let holidayName = mouseenterData[fullDay];
                let holidayStyle = "";
                const isSunday = d1 % 7 === 0;
                const isSaturday = d1 % 7 === 6;
                if (isSunday) cellClass += " sunday";
                if (isSaturday) cellClass += " saturday";
                if (fullDay == today) cellClass += "";
                if (holidayName !== undefined) {
                    cellClass += " holiday";
                    holidayStyle = "background: #ffeaea; color: #e53935; font-weight: bold; position: relative;";
                } else if (!isSunday && !isSaturday) {
                    // 평일 배경색
                    holidayStyle = "background: #f7f7f7; color: #222;";
                } else {
                    holidayStyle = "color: #222;";
                }
                text += `<div class="${cellClass}" data-date="${fullDay}"${fullDay == today ? " id='now'" : ''} style="${holidayStyle}" title="${holidayName ? holidayName : ''}">${dateNum}</div>`;
                d1++;
            }
            // 마지막 줄 빈칸 (while문으로 변경)
            let rest = d1 % 7;
            while (rest > 0 && rest < 7) {
                text += '<div class="date-cell off"></div>';
                rest++;
            }
            text += '</div>';
            // 메모 박스: 1~3건은 한 줄에 한 건씩, 4건 이상은 2+1+1줄로 표시
            const monthStr = month < 10 ? `0${month}` : `${month}`;
            const monthData = monthMemoData && monthMemoData[monthStr] ? monthMemoData[monthStr] : {};
            const holidayNames = Object.keys(monthData);
            if (holidayNames.length > 0) {
                let memoContent = '';
                const holidayEntries = Object.keys(monthData).map(name => `·${name} : ${monthData[name].sort((a,b)=>a-b).map(d=>d+"일").join(", ")}`);
                if (holidayEntries.length === 1) {
                    memoContent = `<div>${holidayEntries[0]}</div>`;
                } else if (holidayEntries.length === 2) {
                    memoContent = `<div>${holidayEntries[0]}</div><div>${holidayEntries[1]}</div>`;
                } else if (holidayEntries.length === 3) {
                    memoContent = `<div>${holidayEntries[0]}</div><div>${holidayEntries[1]}</div><div>${holidayEntries[2]}</div>`;
                } else {
                    // 2+1+1씩 줄바꿈
                    let holidayLines = [];
                    holidayLines.push(`<div>${holidayEntries.slice(0,2).join('  ')}</div>`);
                    for (let i = 2; i < holidayEntries.length; i++) {
                        holidayLines.push(`<div>${holidayEntries[i]}</div>`);
                    }
                    memoContent = holidayLines.join('');
                }
                text += `<div class="memo-box">${memoContent}</div>`;
            } else {
                text += '<div class="memo-box"></div>';
            }
            text += '</div>';
        }
        text += '</div>';
        return text;
    }
} 