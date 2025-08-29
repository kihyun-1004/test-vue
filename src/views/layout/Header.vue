<template>
  <header id="nav" v-if="isAuthenticated">
    <div class="left">
      <h1 class="logo">스마트제조혁신기술개발지원사업</h1>
      <h2 class="logo">이산공정 스마트 제조데이터 공유 플랫폼</h2>
    </div>
    <div class="right">
      <ul>
        <li>
          <h1 class="logo">{{ cmpnyNm }}</h1>
        </li>
        <li>
          <a href="#" title="사용자" class="btn-user">
            <img src="../../assets/images/common/img-user.png" alt="사용자이미지">
            <span v-html="userName"></span> 님
          </a>
          <ul class="btn-user-detail">
            <li>
              <img src="../../assets/images/common/img-user-detail.png" alt="사용자이미지">
              <span v-html="userName"></span>
              <ul class="user-group">
                <li v-html="userDept"></li>
                <li v-html="userJbrp"></li>
              </ul>
            </li>
            <li>
              <ul class="user-detail-btn-wrap">
                <li><a href="#" @click="changePassword" title="패스워드변경" class="pw-change">암호변경</a></li>
                <li><button @click="logout">로그아웃</button></li>
              </ul>
            </li>
          </ul>
        </li>
      </ul>
    </div>
  </header>

  <!-- 모달창 -->
</template>

<script>
export default {
  name: 'Header',
  data() {
    return {
      isAuthenticated: true,
      cmpnyNm: 'test',
      userName: 'test',
      userDept: 'test',
      userJbrp: 'test',
      userGroup: 'test',
      userRole: 'test',
      userEmail: 'test',
      userPhone: 'test',
      userBirth: 'test',
    };
  },
  methods: {
    changePassword() {
      console.log('changePassword');
    },
    logout() {
      console.log('logout');
    },
  }
};
</script>

<style scoped>
header h1 {
  font-size: 22px;
}
header h2 {
  color: #0173C7;
  letter-spacing: -1px;
}
</style>
