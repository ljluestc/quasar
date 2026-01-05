import { mount, flushPromises } from '@vue/test-utils'
import { describe, test, expect } from 'vitest'

import { defineComponent, h, ref } from 'vue'

import QTable from './QTable.js'

describe('[QTable] body slot keyed rows', () => {
  test('does not remount subsequent rows when removing an item and a stable key is provided', async () => {
    const mountCounts = new Map()

    const RowState = defineComponent({
      name: 'RowState',
      props: {
        itemId: {
          type: [ String, Number ],
          required: true
        }
      },
      setup (props) {
        return () => h('div', { class: 'row-state' }, String(props.itemId))
      },
      mounted () {
        const id = this.itemId
        mountCounts.set(id, (mountCounts.get(id) || 0) + 1)
      }
    })

    const Harness = defineComponent({
      name: 'QTableBodySlotKeyHarness',
      setup (_, { expose }) {
        const rows = ref([
          { id: 1 },
          { id: 2 },
          { id: 3 },
          { id: 4 },
          { id: 5 }
        ])

        const columns = [
          { name: 'id', label: 'ID', field: 'id' }
        ]

        function removeMiddleRow () {
          rows.value.splice(2, 1)
        }

        expose({ removeMiddleRow, rows })

        return () => h(QTable, {
          rows: rows.value,
          columns,
          rowKey: 'id'
        }, {
          body: bodyProps => [
            h('tr', { class: 'test-tr' }, [
              h('td', [
                h(RowState, {
                  key: bodyProps.key,
                  itemId: bodyProps.row.id
                })
              ])
            ])
          ]
        })
      }
    })

    const wrapper = mount(Harness)
    await flushPromises()

    expect(mountCounts.get(1)).toBe(1)
    expect(mountCounts.get(2)).toBe(1)
    expect(mountCounts.get(3)).toBe(1)
    expect(mountCounts.get(4)).toBe(1)
    expect(mountCounts.get(5)).toBe(1)

    wrapper.vm.removeMiddleRow()
    await flushPromises()

    expect(mountCounts.get(1)).toBe(1)
    expect(mountCounts.get(2)).toBe(1)
    expect(mountCounts.get(4)).toBe(1)
    expect(mountCounts.get(5)).toBe(1)
  })
})
