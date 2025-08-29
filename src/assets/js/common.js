import store from '@/store'
import axios from 'axios'

export function comm(CMPNY_ID, MJR_CODE, ALL_AT) {
    const obj = {}
    return axios.post("http://"+store.state.Hostname+":"+store.state.SupplyGatewayPort+"/common/COMMCD", { CMPNY_ID, MJR_CODE, ALL_AT })
        .then(res => {
            res.data.forEach(data =>{
                obj[data.CODE] = data.NAME
            })
            return obj
        })
        .catch()
}
export function setformatter(CMPNY_ID, retType){
    return axios.post("http://"+store.state.Hostname+":"+store.state.SupplyGatewayPort+"/comm/" + CMPNY_ID, retType)
        .then(res =>{
            return res.data
        })
        .catch(error => console.log(error))
}

//Excel 다운로드시 this.grid_title_yyyymmddhhmm.xlsx 만들때 날짜 생성성
export function getCurrentDateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    
    return `${year}${month}${day}${hours}${minutes}`;
}

// 회사명 읽어오기 --> 파일 다운로드 시 활용
export async function getExcelFileName(cmpnyId, year) {
    try {
        const res = await axios.get(
            "http://" + store.state.Hostname + ":" + store.state.CollectGatewayPort + "/collect/MD/MDA0010_D1",
            { params: { CMPNY_ID: cmpnyId, retType: 'Q' } }
        );
        const arr = res.data && res.data.body ? res.data.body : [];
        const companyName = arr[0] && arr[0].CMPNY_NM ? arr[0].CMPNY_NM : cmpnyId;
        return `${companyName}_${year || new Date().getFullYear()}.xlsx`;
    } catch (error) {
        console.log(error);
        return `${cmpnyId}_${year || new Date().getFullYear()}.xlsx`;
    }
}


// 메뉴명 가져오기 (sessionStorage에서 메뉴 정보 활용)
export async function getTitleName(menu_id, grid_title) {
    let menuTitle = grid_title || '차트 인쇄';
                
    try {
        // sessionStorage에서 메뉴 리스트 가져오기
        const menuList = JSON.parse(sessionStorage.getItem("menuList"));
        if (menuList && Array.isArray(menuList)) {
            const currentMenu = menuList.find(menu => menu.MENU_ID === menu_id);
            if (currentMenu) {
                menuTitle = currentMenu.MENU_NM || grid_title || '차트 인쇄';
            }
        }
        return  menuTitle;
    } catch (error) {
        console.warn('메뉴명 가져오기 실패:', error);
        return  menuTitle || error;
    }
}