<template>
  <div id="app">
    <div class="main-container-wrap">
      <Header v-if="isAuthenticated" />
      <div class="container-wrap" v-if="isAuthenticated">
        <Splitpanes class="default-theme">
          <Pane size="10">
            <LeftSideBar v-if="isAuthenticated" />
          </Pane>
          <Pane>
            <div class="container">
              <MDIManager v-if="isAuthenticated"></MDIManager>
              <FrameView></FrameView>
              <Footer v-if="isAuthenticated"></Footer>
            </div>
          </Pane>
        </Splitpanes>
      </div>
    </div>
  </div>
  <router-view />
</template>

<script>
import Header from '@/views/layout/Header.vue';
import { Splitpanes, Pane } from 'splitpanes';
import 'splitpanes/dist/splitpanes.css';
import LeftSideBar from '@/views/layout/LeftSideBar.vue';
import MDIManager from '@/views/layout/MDIManager.vue';
import FrameView from '@/views/layout/FrameView.vue';
import Footer from '@/views/layout/Footer.vue';

export default {
  name: 'App',
  components: { Footer, FrameView, MDIManager, LeftSideBar, Header, Splitpanes, Pane },
  data() {
    return {
      isAuthenticated: true,
    };
  }
};
</script>

<style>
@import "./assets/css/import.css";
@import url('https://webfontworld.github.io/sandbox/SBAggro.css');
</style>
