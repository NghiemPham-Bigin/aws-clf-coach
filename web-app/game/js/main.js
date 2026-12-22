// Điểm vào: dựng ứng dụng Vue và chọn trang theo địa chỉ #...
import { createApp, computed, watch } from 'vue';
import { route, toastMsg, restore, tr, LANG } from './store.js';
document.documentElement.lang = LANG;
import { startCloud } from './cloud.js';
import HomePage from './pages/HomePage.js';
import LevelsPage from './pages/LevelsPage.js';
import GuidePage from './pages/GuidePage.js';
import PlayPage from './pages/PlayPage.js';
import CoachChat from './CoachChat.js';

const TITLES = {home: 'Trụ Vững AWS', levels: tr('Màn chơi', 'Levels') + ' · Trụ Vững AWS', guide: tr('Hướng dẫn', 'Guide') + ' · Trụ Vững AWS'};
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

const start = data => { restore(data); const app = createApp(App); app.config.globalProperties.tr = tr; app.config.globalProperties.LANG = LANG; app.mount('#app'); startCloud(); };
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? null);
