const { contextBridge } = require('electron')

contextBridge.exposeInMainWorld('appInfo', {
  name: 'Web of Things',
})
