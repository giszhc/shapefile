import {defineConfig} from 'vite'

export default defineConfig({
    build: {
        lib: {
            entry: 'src/index.ts',
            name: 'Shapefile',
            fileName: 'shapefile',
            formats: ['es']
        }
    }
})
