import { useToast } from 'vue-toast-notification';

export const editorValues = { "Y": "사용", "N": "미사용" }

export function showcboText(cell, formatterParams) {
    var data = cell.getValue()
    return formatterParams[data]
}

export function reteditable(cell) {
    if (cell.getData().STAT === "I") {
        return true
    }
    else {
        return false
    }
}
// 사용방법
// { coltype:'원하는 컬럼', min:최저길이, max:최대길이 }
export function validator(options) {
    let req = ["required"]

    switch (options.coltype) {
        case "str":
            req.push("minLength:" + options.min)
            req.push("maxLength:" + options.max)
            break;
        case "num":
            req.push("min:" + options.min)
            req.push("max:" + options.max)
            break;
        case "regx":
            req.push("regx:" + options.reg)
            break;
        default:
            break;
    }

    return req
}

export function tickCheck(cell) {
    return cell.getRow().getData()[cell.getColumn().getField() + "_YN"];
}

export function NumberCheck(cell) {
    const toast = useToast()
    const row = cell.getRow()
    const getcell = row.getCell("row")

    if (row.isSelected()) {
        console.log('선택')
        getcell.setValue(true)
    }
    else {
        console.log('미선택')
        getcell.setValue(false)
    }
    console.log(getcell.getValue())

    if (isNaN(Number(cell.getValue()))) {
        toast.error('숫자를 입력해 주세요.')
        cell.restoreOldValue()
    }
}

export function DateFormatter(cell) {
    const cValue = cell.getValue();
    let cField = cell.getColumn().getField();
    let chValue = '';

    if (cValue != null && cValue != undefined) {
        if (cField.includes('_DE') || cField.includes('_DT')) {
            chValue = cValue.substring(0, 4) + '-' + cValue.substring(4, 6) + '-' + cValue.substring(6, 8);
        }
        if (cField.includes('_YM')) {
            chValue = cValue.substring(0, 4) + '-' + cValue.substring(4, 6);
        }
        if (cField.includes('_TIME') || cField.includes('_TM')) {
            chValue = cValue.substring(0, 2) + ':' + cValue.substring(2, 4);
        }
    } else {
        chValue = '';
    }

    return chValue;
}

export function AmountFormatter(cell) {
    var cValue = cell.getValue();
    let chValue = 0;

    if (cValue != null && cValue != undefined) {
        chValue = cValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    } else {
        chValue = 0;
    }

    return chValue;

}

// '&divi&' 로 구분함, select 시 CONCAT 함수로 데이터를 붙여야 함
export function diviFormatter(cell) {
    const value = cell.getValue();
    const vArr = value.split("&divi&");
    let elmt = `<table style="width: 100%;border-collapse: collapse;">`;
    vArr.forEach((v, i) => {
        if (vArr.length == i + 1) {
            elmt += `<tr><td>${v}</td></tr>`
        } else {
            elmt += `<tr style="border-bottom: 1px solid #f1f1f1;"><td>${v}</td></tr>`
        }
    })

    elmt += `</table>`
    return elmt;
}


// diviFormatter 쓸 경우 높이가 달라지므로 diviFormatter 를 안쓰는 컬럼의 formatter 에 적용
export function defaultFormatter(cell) {
    const value = cell.getValue();
    const elmt = `<table style="width: 100%;height:100%;border-collapse: collapse;"><tr><td>${value}</td></tr></table>`
    return elmt;
}


export function printHTML(menu_id, menuTitle, grid_title, searchMonth = '') {

        
    // 기존 MSB0020용 헤더 (기본값)
    let printHTML = '';
        printHTML = `
                    <html>
                     <head>
                         <title>${menuTitle}</title>
                         <style>
                             @media print {
                                 @page { 
                                     size: A4 landscape; 
                                     margin: 1cm; 
                                 }
                                 body { 
                                     font-size: 8px; 
                                     color: black;
                                     background: white;
                                 }
                                 .print-header {
                                     text-align: center;
                                     font-size: 16px;
                                     font-weight: bold;
                                     margin-bottom: 20px;
                                 }
                                 table {
                                     width: 100%;
                                     border-collapse: collapse;
                                     font-size: 7px;
                                 }
                                 th, td {
                                     border: 1px solid #333;
                                     padding: 2px;
                                     text-align: center;
                                     vertical-align: middle;
                                 }
                                 th {
                                     background-color: #f5f5f5;
                                     font-weight: bold;
                                 }
                                 .header-row-1 {
                                     background-color: #e0e0e0;
                                 }
                                 .header-row-2 {
                                     background-color: #f0f0f0;
                                 }
                                 .print-footer {
                                     position: fixed;
                                     bottom: 10px;
                                     left: 10px;
                                     font-size: 10px;
                                     color: #666;
                                     text-align: left;
                                 }
                                 .colspan-31 {
                                     text-align: center;
                                     font-weight: bold;
                                 }
                             }
                             body { font-family: Arial, sans-serif; margin: 20px; }
                             .print-header { text-align: center; font-size: 16px; font-weight: bold; margin-bottom: 20px; }
                             table { width: 100%; border-collapse: collapse; font-size: 7px; }
                             th, td { border: 1px solid #333; padding: 2px; text-align: center; vertical-align: middle; }
                             th { background-color: #f5f5f5; font-weight: bold; }
                             .header-row-1 { background-color: #e0e0e0; }
                             .header-row-2 { background-color: #f0f0f0; }
                             .print-footer { position: fixed; bottom: 10px; left: 10px; font-size: 10px; color: #666; text-align: left; }
                             .colspan-31 { text-align: center; font-weight: bold; }
                         </style>
                     </head>
                     <body>
                         <div class="print-header">${grid_title}</div> `;
                          

                        if (menu_id === 'MSB0020' ) {
                            printHTML += `
                            <table>
                            <thead>
                                <tr class="header-row-1">
                                    <th rowspan="2">년월</th>
                                    <th rowspan="2">협력사명</th>
                                    <th rowspan="2">자재코드</th>
                                    <th rowspan="2">자재명</th>
                                    <th rowspan="2">구분</th>
                                    <th rowspan="2">수량합계</th>
                                    <th colspan="31" class="colspan-31">${searchMonth ? searchMonth + ' ' : ''}생산계획일자</th>
                                </tr>
                                 <tr class="header-row-2">
                                     <th>1일</th>
                                     <th>2일</th>
                                     <th>3일</th>
                                     <th>4일</th>
                                     <th>5일</th>
                                     <th>6일</th>
                                     <th>7일</th>
                                     <th>8일</th>
                                     <th>9일</th>
                                     <th>10일</th>
                                     <th>11일</th>
                                     <th>12일</th>
                                     <th>13일</th>
                                     <th>14일</th>
                                     <th>15일</th>
                                     <th>16일</th>
                                     <th>17일</th>
                                     <th>18일</th>
                                     <th>19일</th>
                                     <th>20일</th>
                                     <th>21일</th>
                                     <th>22일</th>
                                     <th>23일</th>
                                     <th>24일</th>
                                     <th>25일</th>
                                     <th>26일</th>
                                     <th>27일</th>
                                     <th>28일</th>
                                     <th>29일</th>
                                     <th>30일</th>
                                     <th>31일</th>
                                 </tr>
                             </thead>
                             <tbody>
                           `;
                        } else if (menu_id === 'MSB0010') {
                            printHTML += `
                            <table>
                            <thead>
                                <tr class="header-row-1">
                                    <th rowspan="2">프로젝트번호</th>
                                    <th rowspan="2">프로젝트명</th>
                                    <th rowspan="2">발주일</th>
                                    <th rowspan="2">발주업체</th>
                                    <th rowspan="2">발주번호</th>
                                    <th rowspan="2">자재코드</th>
                                    <th rowspan="2">자재명</th>
                                    <th rowspan="2">발주수량</th>
                                    <th rowspan="2">입고수량</th>
                                    <th rowspan="2">입고예정일일</th>
                                    <th colspan="4" class="colspan-4">수량</th>
                                    <th rowspan="2">진행률(%)</th>
                                     </tr>
                                 <tr class="header-row-2">
                                     <th>발주</th>
                                     <th>생산</th>
                                     <th>입고</th>
                                     <th>미입고</th>
                                 </tr>
                             </thead>
                             <tbody>
                           `;
                        }
    return printHTML;
}


export function printHTMLFooter(menu_id) {
    let printHTML = '';

    // 푸터 추가
    const userinfo = JSON.parse(sessionStorage.getItem("userInfo"));

    if (menu_id === 'MSC0030' || menu_id === 'MSD0020') {
        printHTML += `
                <div class="print-footer">
                    인쇄자 ID: ${userinfo.emplyr_id} / 인쇄자명: ${userinfo.user_nm || userinfo.emplyr_nm || ''} 
                </div>
            </body>
            </html>
        `;
    } else if (menu_id === 'MDK0010') {
            printHTML += `
                <div class="print-footer" style="width:100%;display:flex;justify-content:space-between;font-size:12px;color:#888;margin-top:20px;">
                    <div>인쇄자 ID: ${userinfo.emplyr_id} / 인쇄자명: ${userinfo.user_nm || userinfo.emplyr_nm || ''}</div>
                </div>
            `;
    } else  {
        printHTML += `
                        </tbody>
                    </table>
                    <div class="print-footer">
                        인쇄자 ID: ${userinfo?.emplyr_id || ''} / 인쇄자명: ${userinfo?.user_nm || userinfo?.emplyr_nm || ''}
                    </div>
                </body>
            </html>
        `;
    }

    return printHTML;
}

// MSC0020 전용 두 줄 헤더 HTML 생성 함수 (진행률은 별도 컬럼)
export function printHeaderMSC0020(menuTitle, grid_title) {
    return `
        <html>
            <head>
                <title>${menuTitle}</title>
                <style>
                    @media print {
                        @page { 
                            size: A4 landscape; 
                            margin: 1cm; 
                        }
                        body { 
                            font-size: 10px; 
                            color: black;
                            background: white;
                        }
                        .print-header {
                            text-align: center;
                            font-size: 16px;
                            font-weight: bold;
                            margin-bottom: 20px;
                        }
                        table {
                            width: 100%;
                            border-collapse: collapse;
                            font-size: 9px;
                        }
                        th, td {
                            border: 1px solid #333;
                            padding: 3px;
                            text-align: center;
                            vertical-align: middle;
                        }
                        th {
                            background-color: #f5f5f5;
                            font-weight: bold;
                        }
                        .header-row-1 {
                            background-color: #e0e0e0;
                        }
                        .header-row-2 {
                            background-color: #f0f0f0;
                        }
                        .print-footer {
                            position: fixed;
                            bottom: 10px;
                            left: 10px;
                            font-size: 10px;
                            color: #666;
                            text-align: left;
                        }
                        .colspan-3 {
                            text-align: center;
                            font-weight: bold;
                            color: #0066cc;
                            border-bottom: 2px solid #0066cc;
                        }
                        .quantity-group {
                            background-color: #e6f3ff;
                        }
                    }
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .print-header { text-align: center; font-size: 16px; font-weight: bold; margin-bottom: 20px; }
                    table { width: 100%; border-collapse: collapse; font-size: 9px; }
                    th, td { border: 1px solid #333; padding: 3px; text-align: center; vertical-align: middle; }
                    th { background-color: #f5f5f5; font-weight: bold; }
                    .header-row-1 { background-color: #e0e0e0; }
                    .header-row-2 { background-color: #f0f0f0; }
                    .print-footer { position: fixed; bottom: 10px; left: 10px; font-size: 10px; color: #666; text-align: left; }
                    .colspan-3 { text-align: center; font-weight: bold; color: #0066cc; border-bottom: 2px solid #0066cc; }
                    .quantity-group { background-color: #e6f3ff; }
                </style>
            </head>
            <body>
                <div class="print-header">${grid_title}</div>
                <table>
                    <thead>
                        <tr class="header-row-1">
                            <th rowspan="2">프로젝트명</th>
                            <th rowspan="2">공정명</th>
                            <th rowspan="2">품목코드</th>
                            <th rowspan="2">품목명</th>
                            <th colspan="3" class="colspan-3 quantity-group">수량</th>
                            <th rowspan="2">진행률(%)</th>
                        </tr>
                        <tr class="header-row-2">
                            <th>계획</th>
                            <th>생산</th>
                            <th>불량</th>
                        </tr>
                    </thead>
                    <tbody>
    `;
}

// MSC0030 전용 HTML 생성 함수 (차트 + 검사현황 테이블)
export function printHTMLMSC0030(menuTitle) {
    let printHTML = '';
    printHTML = `
        <html>
         <head>
             <title>${menuTitle}</title>
             <style>
                 @media print {
                     @page { 
                         size: A4 landscape; 
                         margin: 1cm; 
                     }
                     body { 
                         font-size: 8px; 
                         color: black;
                         background: white;
                     }
                     .print-header {
                         text-align: center;
                         font-size: 16px;
                         font-weight: bold;
                         margin-bottom: 20px;
                     }
                     .chart-section {
                         margin-bottom: 20px;
                         text-align: center;
                     }
                     .chart-image {
                         max-width: 100%;
                         height: auto;
                     }
                     .grid-section {
                         margin-top: 20px;
                     }
                     .grid-section h3 {
                         font-size: 14px;
                         font-weight: bold;
                         margin-bottom: 10px;
                         text-align: center;
                     }
                     .print-table {
                         width: 100%;
                         border-collapse: collapse;
                         font-size: 7px;
                     }
                     .print-table th, .print-table td {
                         border: 1px solid #333;
                         padding: 2px;
                         text-align: center;
                         vertical-align: middle;
                     }
                     .print-table th {
                         background-color: #f5f5f5;
                         font-weight: bold;
                     }
                     .print-table tfoot tr {
                         background-color: #f8f9fa;
                         font-weight: bold;
                     }
                     .print-footer {
                         position: fixed;
                         bottom: 10px;
                         left: 10px;
                         font-size: 10px;
                         color: #666;
                         text-align: left;
                     }
                 }
                 body { font-family: Arial, sans-serif; margin: 20px; }
                 .print-header { text-align: center; font-size: 16px; font-weight: bold; margin-bottom: 20px; }
                 .chart-section { margin-bottom: 20px; text-align: center; }
                 .chart-image { max-width: 100%; height: auto; }
                 .grid-section { margin-top: 20px; }
                 .grid-section h3 { font-size: 14px; font-weight: bold; margin-bottom: 10px; text-align: center; }
                 .print-table { width: 100%; border-collapse: collapse; font-size: 7px; }
                 .print-table th, .print-table td { border: 1px solid #333; padding: 2px; text-align: center; vertical-align: middle; }
                 .print-table th { background-color: #f5f5f5; font-weight: bold; }
                 .print-table tfoot tr { background-color: #f8f9fa; font-weight: bold; }
                 .print-footer { position: fixed; bottom: 10px; left: 10px; font-size: 10px; color: #666; text-align: left; }
             </style>
         </head>
         <body>
             <div class="print-header">${menuTitle}</div>
    `;
    return printHTML;
}

// printCalendar 전용 HTML 생성 함수 (차트 + 검사현황 테이블)
export function printCalendarHeader(yearText, calendarHTML, printFooter) {
    let printHTML = '';
    printHTML = `
        <html>
            <head>
            <title>${yearText}년 달력</title>
            <style>
                @media print {
                @page { size: A4 landscape; margin: 4mm 8mm 4mm 8mm; }
                body { zoom: 0.88; margin-bottom: 30px; }
                .year-input input { margin-top: 10px !important; }
                .print-footer {
                    /* position: fixed; */
                    left: 0;
                    bottom: 0;
                    width: 100%;
                    text-align: left;
                    font-size: 12px;
                    color: #888;
                    margin: 0;
                    padding: 0 10mm 5mm 10mm;
                    background: #fff;
                    z-index: 1000;
                }
                .month-card { min-height: 150px !important; }
                .memo-box { min-height: 55px !important; max-height: 55px !important; height: 55px !important; }
                .date-cell { height: 22px !important; }
                .month-header { padding: 5px 0 3px 0 !important; }
                .days-row div { padding: 2px 0 !important; }
                .calendar-grid { gap: 3px 4px !important; row-gap: 2px !important; }
                }
                body { font-family: Arial, sans-serif; margin: 20px; }
                .print-year { font-size: 28px; font-weight: bold; text-align: center; margin-bottom: 12px; }
                .print-headtime { font-size: 10px; text-align: left; color: #888; margin-bottom: 8px; position: absolute; top: 10px; left: 10px; }
                .print-title { font-size: 18px; font-weight: bold; text-align: center; margin-bottom: 12px; }
                .month-card { min-height: 160px !important; }
                .memo-box { min-height: 60px !important; max-height: 60px !important; height: 60px !important; }
                .calendar-header-row {
                display: flex;
                justify-content: center;
                width: 100%;
                margin-bottom: 12px;
                }
                .print-title {
                font-size: 20px;
                font-weight: 900;
                text-align: center;
                margin-bottom: 14px;
                }
            </style>
            </head>
            <body>
            <div class="print-title">${yearText}년 달력</div>
            <div>${calendarHTML}</div>
            ${printFooter}
            </body>
        </html>
    `;
    return printHTML;
}

// printCalendar 전용 HTML 생성 함수 (차트 + 검사현황 테이블)
export function printHTMLMSE0040(menuTitle) {
    let printHTML = '';
    printHTML = `
        <html>
            <head>
                <title>${menuTitle}</title>
                <style>
                    @media print {
                        @page { size: A4 landscape; margin: 10mm; }
                        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
                        .print-header { font-size: 18px; font-weight: bold; text-align: center; margin-bottom: 20px; }
                        .chart-section { text-align: center; margin: 20px 0; }
                        .chart-image { max-width: 100%; height: auto; }
                        .grid-section { margin-top: 20px; }
                        .print-table { width: 100%; border-collapse: collapse; font-size: 10px; }
                        .print-table th, .print-table td { border: 1px solid #333; padding: 4px; text-align: center; }
                        .print-table th { background-color: #f0f0f0; font-weight: bold; }
                        .print-footer { position: fixed; bottom: 10px; left: 10px; font-size: 10px; color: #666; }
                    }
                    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
                    .print-header { font-size: 18px; font-weight: bold; text-align: center; margin-bottom: 20px; }
                    .chart-section { text-align: center; margin: 20px 0; }
                    .chart-image { max-width: 100%; height: auto; }
                    .grid-section { margin-top: 20px; }
                    .print-table { width: 100%; border-collapse: collapse; font-size: 10px; }
                    .print-table th, .print-table td { border: 1px solid #333; padding: 4px; text-align: center; }
                    .print-table th { background-color: #f0f0f0; font-weight: bold; }
                    .print-footer { position: fixed; bottom: 10px; left: 10px; font-size: 10px; color: #666; }
                </style>
            </head>
            <body>
                <div class="print-header">${menuTitle}</div>
    `;
    return printHTML;
}