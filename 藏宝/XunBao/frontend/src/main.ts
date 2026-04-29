import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { Button, Cell, CellGroup, Icon, Image as VanImage, Lazyload, Loading, Overlay, Popup, PullRefresh, Swipe, SwipeItem, Toast } from 'vant'
import 'vant/lib/index.css'

import App from './App.vue'
import router from './router'
import './styles/index.scss'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ElementPlus, { locale: zhCn })

app.use(Button)
app.use(Cell)
app.use(CellGroup)
app.use(Icon)
app.use(VanImage)
app.use(Lazyload, {
  lazyComponent: true
})
app.use(Loading)
app.use(Overlay)
app.use(Popup)
app.use(PullRefresh)
app.use(Swipe)
app.use(SwipeItem)
app.use(Toast)

app.mount('#app')
