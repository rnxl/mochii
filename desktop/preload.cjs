const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('mochiiDesktop', Object.freeze({ platform: 'windows', version: '1.0.0' }));
