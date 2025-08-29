export function convertToResArray(dataArray, pId = null, level = 0, parentPath = "", parentPathnm = "") {
    const res = {
        id: "",
        pId,
        name: "",
        children: [],
        menu: "",
        idx: 0,
        lev: level,
        fullPath: parentPath, // 부모 항목의 fullPath를 현재 항목의 fullPath에 추가
        fullPathNm: parentPathnm,
    };

    dataArray.forEach((item) => {
        if (item.pId === pId) {
            const childRes = convertToResArray(dataArray, 
                                item.id, 
                                level + 1, 
                                `${parentPath}/${item.id == "ROOT" ? "views" : item.id}`,
                                `${parentPathnm}>${item.id == "ROOT"? "홈" : item.name}`); // 자식 항목의 fullPath 계산
            childRes.name = item.name;
            childRes.id = item.id;
            childRes.pId = pId;
            childRes.idx = item.idx;
            childRes.menu = item.menu;
            childRes.sc = item.sc != undefined ? item.sc : "";
            childRes.si = item.sc != undefined ? item.sc.replace("/", "") : "";
            childRes.folder = item.sc != undefined ? item.sc.replace("/", "").slice(0, 3) : "";
            childRes.fullPathNm = parentPathnm;
            if (childRes.children.length === 0) {
                childRes.children = {};
            }
            res.children.push(childRes);
        }
    });

    if (res.children.length === 0) {
        res.children = {};
    }

    return res;
}

export function ArrayToTree(dataArray, upperCode) {
    const result = [];
    for (var i = 0; i < dataArray.length; i++) {
        var data = dataArray[i];
        if (data.UPPER_CODE === upperCode) {
            var lowerCode = ArrayToTree(dataArray, data.CODE);
            var node = {
                CODE: data.CODE,
                NAME: data.NAME,
                UPPER_CODE: data.UPPER_CODE,
                UPPER_NAME: data.UPPER_NAME,
                CP: data.CP,
                DATA: data.DATA,
                LOWER_CODE: lowerCode,
            };
            result.push(node);
        }
    }

    return result;
}