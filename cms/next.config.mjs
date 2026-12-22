import { withPayload } from '@payloadcms/next/withPayload'
import { createRequire } from 'node:module'
const resolveUI = createRequire(import.meta.resolve('@payloadcms/next/views')).resolve('@payloadcms/ui')
export default withPayload({
  devIndicators:false, poweredByHeader:false, reactStrictMode:true,
  webpack(config) {
    config.resolve.alias['@payloadcms/ui$'] = resolveUI
    return config
  }
})
