<template>
  <div class="lnb-wrap" v-if="isAuthenticated">
    <div class="lnb-tab" id="lnb-tab-wrap">
      <ul class="tab-box" id="tab">
        <li class="tab01 on" data-tab="tab-1" @click="switchTab('tab-1')">
          <a href="#" class="" title="전체메뉴"></a>
        </li>
        <li class="tab02" data-tab="tab-2" @click="switchTab('tab-2')">
          <a href="#" class="" title="즐겨찾기"></a>
        </li>
        <li class="tab03" data-tab="tab-3" @click="switchTab('tab-3')">
          <a href="#" class="" title="메뉴검색"></a>
        </li>
        <li class="tab04">
          <a href="#" class="" title="메뉴 전체열기"></a>
        </li>
      </ul>
    </div>

    <div class="lnb-tab-cont-wrap" id="lnb-tab-cont-wrap">
      <div class="left-menu tab-cont tab-cont01 on" id="tab-1">
        <nav class="nav">
          <div class="lnb-menu">
            <ul class="dep1" ref="zzzz">
              <li class="dep1-1">
                <a class="menu itemId" href="#" data-name="itemName" data-sc="itemSc" data-si="itemSi" data-folder="itemFolder">MENU1</a>
              </li>
              <li class="no-bg">
                <a class="prog itemId" href="#" data-name="itemName" data-sc="itemSc" data-si="itemSi" data-folder="itemFolder">MENU2</a>
              </li>
              <li class="">
              </li>
            </ul>
            <ul class="dep2">
              <li class="dep2-1"><a class="menu">M1-1</a></li>
            </ul>
          </div>
        </nav>
      </div>

      <div class="tab-cont tab-cont02" id="tab-2">
        <p class="tit">즐겨찾기</p>
        <div class="star-list">
          <ul id="bookmarkList">
            <li>
              <span>1</span>
              <a href="#" title="페이지명">페이지명</a>
            </li>
            <li>
              <span>2</span>
              <a href="#" title="페이지명">페이지명</a>
            </li>
          </ul>
        </div>
      </div>
      <!-- //tab-cont02 -->
    </div>

    <div class="tab-cont tab-cont03" id="tab-3">
      <div class="lnb-menu-search">
        <input
          type="text"
          name="menuSearch"
          id="menuSearchInput"
          class=""
          placeholder="메뉴검색"
        />
        <label for="menuSearchInput" class="hide">메뉴검색</label>
        <a href="#" class="btn-search" title="검색" @click="performSearch"></a>
      </div>
      <!--      <div class="result-wrap" v-if="searchResults.length > 0 || searchKeyword">-->
      <!--        <p class="result-txt" v-if="searchKeyword">-->
      <!--          <span>'{{ searchKeyword }}'</span>에<br> 대한 메뉴검색 결과입니다.-->
      <!--        </p>-->
      <!--        <ul>-->
      <!--          <li v-for="(result, index) in searchResults" :key="index">-->
      <!--            <span class="num">{{ index + 1 }}</span>-->
      <!--            <a-->
      <!--              href="#"-->
      <!--              :title="result.name"-->
      <!--              @click="moveToSearchResult(result)"-->
      <!--              class="search-result-item"-->
      <!--            >-->
      <!--              {{ result.name }}-->
      <!--            </a>-->
      <!--          </li>-->
      <!--        </ul>-->
      <!--        <p v-if="searchKeyword && searchResults.length === 0" class="no-result">-->
      <!--          검색 결과가 없습니다.-->
      <!--        </p>-->
      <!--      </div>-->
    </div>
    <a class="btn-lnb-open on" href="#" title="lnb 버튼"></a>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'LeftSideBar',
  data() {
    return {
      isAuthenticated: true,
      allMenuItems: [],
      list: [],
    };
  },

  mounted() {
    this.initTree();
  },

  methods: {
    switchTab(tab) {},
    performSearch() {
      console.log('performSearch');
    },
    async initTree() {
      await this.getTreeData();


    },
    async getTreeData() {
      const dataArray = [];
      const treeChildren = [];
      const userInfo = {
        userId: 'test',
        userNm: 'test',
        userDept: 'test',
        userJbrp: 'test',
        userGroup: 'test',
        userRole: 'test',
        userEmail: 'test',
        userPhone: 'test',
        userBirth: 'test',
      };
      const response = await axios.get('..//assets/json/route.json');
      const sortRes = response.data.sort((a, b) => a.SN - b.SN)  // 기존코드(SN으로 정렬)
      sessionStorage.setItem('menuList', JSON.stringify(sortRes))
      sortRes.forEach((item, i) => {
        const obj = {
          id: item.MENU_ID,
          name: item.MENU_NM,
          pId: !item.UPPER_MENU_ID ? null : item.UPPER_MENU_ID,
          menu: item.MENU_SE,
          idx: item.SN,
          sc: item.SCRIN_COURS,
        }
        dataArray.push(obj);

        if( i === sortRes.length - 1 ) {

        }
      })

    },
  },
};
</script>

<style lang="scss" scoped></style>