import { createApp } from 'vue'
import App from './App.vue'
import { initTheme } from './composables/useTheme'
import { initTextSize } from './composables/useTextSize'
import { initRadius } from './composables/useRadius'
import './styles/tokens.css'
import './styles/base.css'
import './styles/markdown.css'
import './playground/demos.css'

initTheme()
initTextSize()
initRadius()

createApp(App).mount('#app')
