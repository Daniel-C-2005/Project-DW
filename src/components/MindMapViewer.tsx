'use client'
import { useCallback, useState, useEffect, useMemo } from 'react'
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
  Position,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { ChevronRight, ChevronDown } from 'lucide-react'

interface MindMapNode {
  id: string
  label: string
  level: number
  children?: MindMapNode[]
}

interface MindMapData {
  title: string
  nodes: MindMapNode[]
}

interface MindMapViewerProps {
  data: MindMapData
}

export default function MindMapViewer({ data }: MindMapViewerProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [collapsedNodes, setCollapsedNodes] = useState<Set<string>>(new Set())

  const toggleNodeCollapse = useCallback((nodeId: string) => {
    setCollapsedNodes(prev => {
      const newSet = new Set(prev)
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId)
      } else {
        newSet.add(nodeId)
      }
      return newSet
    })
  }, [])

  useEffect(() => {
    if (!data || !data.nodes) return

    const flowNodes: Node[] = []
    const flowEdges: Edge[] = []

    // Nodo central
    flowNodes.push({
      id: 'central',
      type: 'default',
      data: { 
        label: (
          <div className="px-6 py-4 text-center">
            <div className="text-lg font-bold text-dark-text">{data.title}</div>
          </div>
        )
      },
      position: { x: 600, y: 50 },
      style: {
        background: '#4f46e5',
        color: 'white',
        border: '2px solid #6366f1',
        borderRadius: '12px',
        fontSize: '16px',
        fontWeight: 'bold',
        padding: '20px',
        minWidth: '200px',
      },
      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,
    })

    // Distribuir nodos de nivel 1 en círculo
    const level1Count = data.nodes.length
    const angleStep = (2 * Math.PI) / level1Count
    const radius = 300

    data.nodes.forEach((node, index) => {
      const angle = angleStep * index - Math.PI / 2
      const x = 600 + radius * Math.cos(angle)
      const y = 300 + radius * Math.sin(angle)

      const isCollapsed = collapsedNodes.has(node.id)
      const hasChildren = node.children && node.children.length > 0

      // Nodo nivel 1
      flowNodes.push({
        id: node.id,
        type: 'default',
        data: {
          label: (
            <div 
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => hasChildren && toggleNodeCollapse(node.id)}
            >
              {hasChildren && (
                isCollapsed ? 
                  <ChevronRight className="w-4 h-4" /> : 
                  <ChevronDown className="w-4 h-4" />
              )}
              <span className="font-semibold">{node.label}</span>
            </div>
          )
        },
        position: { x, y },
        style: {
          background: '#2d2d2d',
          color: '#a3a3a3',
          border: '2px solid #3730a3',
          borderRadius: '8px',
          padding: '12px 16px',
          minWidth: '150px',
        },
        sourcePosition: Position.Bottom,
        targetPosition: Position.Top,
      })

      // Edge desde central a nivel 1
      flowEdges.push({
        id: `e-central-${node.id}`,
        source: 'central',
        target: node.id,
        type: 'smoothstep',
        animated: false,
        style: { stroke: '#6366f1', strokeWidth: 2 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#6366f1',
        },
      })

      // Nodos hijos (nivel 2) - solo si no está colapsado
      if (!isCollapsed && node.children) {
        const childCount = node.children.length
        const childAngleStart = angle - (childCount - 1) * 0.3 / 2

        node.children.forEach((child, childIndex) => {
          const childAngle = childAngleStart + childIndex * 0.3
          const childX = x + 200 * Math.cos(childAngle)
          const childY = y + 200 * Math.sin(childAngle)

          flowNodes.push({
            id: child.id,
            type: 'default',
            data: { 
              label: (
                <div className="text-sm">{child.label}</div>
              )
            },
            position: { x: childX, y: childY },
            style: {
              background: '#1a1a1a',
              color: '#e5e5e5',
              border: '1px solid #2d2d2d',
              borderRadius: '6px',
              padding: '8px 12px',
              fontSize: '13px',
              minWidth: '120px',
            },
            sourcePosition: Position.Bottom,
            targetPosition: Position.Top,
          })

          flowEdges.push({
            id: `e-${node.id}-${child.id}`,
            source: node.id,
            target: child.id,
            type: 'smoothstep',
            animated: false,
            style: { stroke: '#4b5563', strokeWidth: 1.5 },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: '#4b5563',
            },
          })
        })
      }
    })

    setNodes(flowNodes)
    setEdges(flowEdges)
  }, [data, collapsedNodes, toggleNodeCollapse, setNodes, setEdges])

  // Memoize empty objects to prevent React Flow warning
  const nodeTypes = useMemo(() => ({}), [])
  const edgeTypes = useMemo(() => ({}), [])

  return (
    <div className="w-full h-full bg-dark-bg rounded-lg border border-dark-border">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        attributionPosition="bottom-left"
        className="bg-dark-bg"
      >
        <Controls className="bg-dark-surface border border-dark-border" />
        <Background color="#2d2d2d" gap={16} />
      </ReactFlow>
    </div>
  )
}
