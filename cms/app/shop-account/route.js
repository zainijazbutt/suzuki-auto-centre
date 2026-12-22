import config from '@payload-config'
import {getPayload} from 'payload'
import {customerAction} from '../../customer.mjs'

export async function POST(request) {
  return customerAction(await getPayload({config}),request)
}
