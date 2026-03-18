'use client'

import { FamilyMember, TreeNode } from '@/types/family'
import { useMemo } from 'react'

interface FamilyTreeVisualizationProps {
  members: FamilyMember[]
  selectedMember: FamilyMember | null
  onSelectMember: (member: FamilyMember) => void
}

const NODE_WIDTH = 160
const NODE_HEIGHT = 80
const HORIZONTAL_GAP = 40
const VERTICAL_GAP = 100
const SPOUSE_GAP = 20

function buildTree(members: FamilyMember[]): TreeNode[] {
  // Find root members (those without parents or marked as root)
  const rootMembers = members.filter(m => {
    if (m.isRoot) return true
    const hasParents = m.fatherId || m.motherId
    return !hasParents
  })

  // Get all children for a member
  const getChildren = (memberId: string): FamilyMember[] => {
    return members.filter(m => m.fatherId === memberId || m.motherId === memberId)
  }

  // Get spouse
  const getSpouse = (member: FamilyMember): FamilyMember | null => {
    if (member.spouseId) {
      return members.find(m => m.id === member.spouseId) || null
    }
    // Check if anyone has this member as spouse
    return members.find(m => m.spouseId === member.id) || null
  }

  // Build tree recursively
  const buildNode = (member: FamilyMember): TreeNode => {
    const spouse = getSpouse(member)
    const children = getChildren(member)

    return {
      member,
      spouse,
      children: children
        .filter(child => {
          // Avoid duplicate children when both parents exist
          if (member.gender === 'female') {
            return !child.fatherId || child.fatherId === member.spouseId
          }
          return true
        })
        .map(child => buildNode(child)),
      x: 0,
      y: 0,
    }
  }

  return rootMembers.map(root => buildNode(root))
}

function calculatePositions(trees: TreeNode[]): { width: number; height: number } {
  let maxWidth = 0
  let maxHeight = 0

  const calculateSubtreeWidth = (node: TreeNode): number => {
    const coupleWidth = node.spouse
      ? NODE_WIDTH * 2 + SPOUSE_GAP
      : NODE_WIDTH

    if (node.children.length === 0) {
      return coupleWidth
    }

    const childrenWidth = node.children.reduce((sum, child) => {
      return sum + calculateSubtreeWidth(child) + HORIZONTAL_GAP
    }, -HORIZONTAL_GAP)

    return Math.max(coupleWidth, childrenWidth)
  }

  const positionNode = (node: TreeNode, startX: number, depth: number): number => {
    node.y = depth * (NODE_HEIGHT + VERTICAL_GAP)

    const coupleWidth = node.spouse
      ? NODE_WIDTH * 2 + SPOUSE_GAP
      : NODE_WIDTH

    if (node.children.length === 0) {
      node.x = startX + coupleWidth / 2 - NODE_WIDTH / 2
      if (node.spouse) {
        // Position spouse
      }
      return coupleWidth
    }

    const totalWidth = calculateSubtreeWidth(node)
    const childrenStartX = startX + (totalWidth - coupleWidth) / 2

    node.x = startX + totalWidth / 2 - NODE_WIDTH / 2

    let currentX = startX
    node.children.forEach(child => {
      const childWidth = calculateSubtreeWidth(child)
      positionNode(child, currentX, depth + 1)
      currentX += childWidth + HORIZONTAL_GAP
    })

    maxHeight = Math.max(maxHeight, node.y + NODE_HEIGHT)
    maxWidth = Math.max(maxWidth, startX + totalWidth)

    return totalWidth
  }

  let currentX = 50
  trees.forEach(tree => {
    const width = positionNode(tree, currentX, 0)
    currentX += width + HORIZONTAL_GAP * 2
  })

  return { width: maxWidth + 100, height: maxHeight + 100 }
}

export default function FamilyTreeVisualization({
  members,
  selectedMember,
  onSelectMember,
}: FamilyTreeVisualizationProps) {
  const trees = useMemo(() => buildTree(members), [members])
  const dimensions = useMemo(() => calculatePositions(trees), [trees])

  const renderNode = (node: TreeNode, key: string): React.ReactNode => {
    const isSelected = selectedMember?.id === node.member.id
    const hasSpouse = node.spouse !== null

    // Calculate connection lines to children
    const renderConnections = () => {
      if (node.children.length === 0) return null

      const parentCenterX = node.x + NODE_WIDTH / 2 + (hasSpouse ? (NODE_WIDTH + SPOUSE_GAP) / 2 : 0)
      const parentBottomY = node.y + NODE_HEIGHT
      const childrenTopY = node.children[0].y

      // Vertical line from parent
      const midY = parentBottomY + (childrenTopY - parentBottomY) / 2

      const lines: React.ReactNode[] = []

      // Main vertical line down
      lines.push(
        <line
          key={`v-${key}`}
          x1={parentCenterX}
          y1={parentBottomY}
          x2={parentCenterX}
          y2={midY}
          stroke="#94a3b8"
          strokeWidth="2"
        />
      )

      // Horizontal line connecting children
      if (node.children.length > 1) {
        const leftChildX = node.children[0].x + NODE_WIDTH / 2
        const rightChildX = node.children[node.children.length - 1].x + NODE_WIDTH / 2

        lines.push(
          <line
            key={`h-${key}`}
            x1={leftChildX}
            y1={midY}
            x2={rightChildX}
            y2={midY}
            stroke="#94a3b8"
            strokeWidth="2"
          />
        )
      }

      // Lines to each child
      node.children.forEach((child, idx) => {
        const childCenterX = child.x + NODE_WIDTH / 2
        lines.push(
          <line
            key={`c-${key}-${idx}`}
            x1={childCenterX}
            y1={midY}
            x2={childCenterX}
            y2={child.y}
            stroke="#94a3b8"
            strokeWidth="2"
          />
        )
      })

      return lines
    }

    // Spouse connection line
    const spouseConnection = hasSpouse ? (
      <line
        x1={node.x + NODE_WIDTH}
        y1={node.y + NODE_HEIGHT / 2}
        x2={node.x + NODE_WIDTH + SPOUSE_GAP}
        y2={node.y + NODE_HEIGHT / 2}
        stroke="#f472b6"
        strokeWidth="2"
        strokeDasharray="4 2"
      />
    ) : null

    return (
      <g key={key}>
        {/* Member node */}
        <g
          onClick={() => onSelectMember(node.member)}
          style={{ cursor: 'pointer' }}
        >
          <rect
            x={node.x}
            y={node.y}
            width={NODE_WIDTH}
            height={NODE_HEIGHT}
            rx="8"
            fill={isSelected ? '#fef3c7' : node.member.gender === 'male' ? '#dbeafe' : node.member.gender === 'female' ? '#fce7f3' : '#f3f4f6'}
            stroke={isSelected ? '#f59e0b' : '#d1d5db'}
            strokeWidth={isSelected ? 2 : 1}
          />
          {node.member.photoUrl ? (
            <image
              href={node.member.photoUrl}
              x={node.x + 8}
              y={node.y + 8}
              width={32}
              height={32}
              clipPath="circle(16px)"
            />
          ) : (
            <circle
              cx={node.x + 24}
              cy={node.y + 24}
              r="16"
              fill={node.member.gender === 'male' ? '#3b82f6' : node.member.gender === 'female' ? '#ec4899' : '#6b7280'}
            />
          )}
          <text
            x={node.x + NODE_WIDTH / 2}
            y={node.y + 52}
            textAnchor="middle"
            fontSize="12"
            fontWeight="500"
            fill="#1f2937"
          >
            {node.member.firstName}
          </text>
          <text
            x={node.x + NODE_WIDTH / 2}
            y={node.y + 68}
            textAnchor="middle"
            fontSize="11"
            fill="#6b7280"
          >
            {node.member.lastName}
          </text>
        </g>

        {/* Spouse node */}
        {node.spouse && (
          <g
            onClick={() => onSelectMember(node.spouse!)}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x={node.x + NODE_WIDTH + SPOUSE_GAP}
              y={node.y}
              width={NODE_WIDTH}
              height={NODE_HEIGHT}
              rx="8"
              fill={selectedMember?.id === node.spouse.id ? '#fef3c7' : node.spouse.gender === 'male' ? '#dbeafe' : node.spouse.gender === 'female' ? '#fce7f3' : '#f3f4f6'}
              stroke={selectedMember?.id === node.spouse.id ? '#f59e0b' : '#d1d5db'}
              strokeWidth={selectedMember?.id === node.spouse.id ? 2 : 1}
            />
            <circle
              cx={node.x + NODE_WIDTH + SPOUSE_GAP + 24}
              cy={node.y + 24}
              r="16"
              fill={node.spouse.gender === 'male' ? '#3b82f6' : node.spouse.gender === 'female' ? '#ec4899' : '#6b7280'}
            />
            <text
              x={node.x + NODE_WIDTH + SPOUSE_GAP + NODE_WIDTH / 2}
              y={node.y + 52}
              textAnchor="middle"
              fontSize="12"
              fontWeight="500"
              fill="#1f2937"
            >
              {node.spouse.firstName}
            </text>
            <text
              x={node.x + NODE_WIDTH + SPOUSE_GAP + NODE_WIDTH / 2}
              y={node.y + 68}
              textAnchor="middle"
              fontSize="11"
              fill="#6b7280"
            >
              {node.spouse.lastName}
            </text>
          </g>
        )}

        {spouseConnection}
        {renderConnections()}

        {/* Render children */}
        {node.children.map((child, idx) => renderNode(child, `${key}-${idx}`))}
      </g>
    )
  }

  if (members.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 text-gray-500">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <p className="text-lg font-medium">No family members yet</p>
          <p className="text-sm">Add your first family member to start building your tree</p>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-auto w-full h-full bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg border">
      <svg
        width={Math.max(dimensions.width, 800)}
        height={Math.max(dimensions.height, 400)}
        className="min-w-full"
      >
        {trees.map((tree, idx) => renderNode(tree, `tree-${idx}`))}
      </svg>
    </div>
  )
}
