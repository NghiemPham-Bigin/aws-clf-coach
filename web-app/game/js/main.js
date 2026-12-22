// Điểm vào: dựng ứng dụng Vue và chọn trang theo địa chỉ #...
import { createApp, computed, watch } from 'vue';
import { route, toastMsg, restore } from './store.js';
import { startCloud } from './cloud.js';
import HomePage from './pages/HomePage.js';
import LevelsPage from './pages/LevelsPage.js';
import GuidePage from './pages/GuidePage.js';
import PlayPage from './pages/PlayPage.js';
import CoachChat from './CoachChat.js';

const TITLES = {home: 'Trụ Vững AWS', levels: 'Màn chơi · Trụ Vững AWS', guide: 'Hướng dẫn · Trụ Vững AWS'};
const App = {
  components: {HomePage, LevelsPage, GuidePage, PlayPage, CoachChat},
  setup(){
    const view = computed(() => route.value.startsWith('play-') ? 'play' : route.value.startsWith('levels') ? 'levels' : TITLES[route.value] ? route.value : 'home');
    const levelId = computed(() => route.value.slice(5));
    watch(view, v => { if (v !== 'play') { document.title = TITLES[v]; scrollTo(0, 0); } }, {immediate: true});
    return {view, levelId, toastMsg};
  },
  template: `<HomePage v-if="view === 'home'"/>
    <LevelsPage v-else-if="view === 'levels'"/>
    <GuidePage v-else-if="view === 'guide'"/>
    <PlayPage v-else :id="levelId"/>
    <CoachChat/>
    <div :class="['toast', {on: toastMsg}]" role="status">{{ toastMsg }}</div>`,
};

const start = data => { restore(data); createApp(App).mount('#app'); startCloud(); };
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? null);
