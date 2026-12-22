import { RootPage } from '@payloadcms/next/views'
import config from '@payload-config'
import { importMap } from '../importMap'
export default function Page({params, searchParams}) {
  return RootPage({config, params, searchParams, importMap})
}