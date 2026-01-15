import { SvgIconComponent } from '@mui/icons-material';
import { TextFields } from '@mui/icons-material';

export interface NodeType {
    type: string;
    label: string;
    icon: SvgIconComponent | (() => JSX.Element);
 
    originalData?: any;
    description?: string;
}

export type NodeTypes = Record<string, NodeType>;


export const BASIC_NODE_TYPES: NodeTypes = {
    Text: {
        type: 'Text',
        label: 'Text',
        icon: TextFields
    }
};


export const NODE_TYPES: NodeTypes = {};


export interface NodeGroupType {
    id: string;
    name: string;
    description: string;
    types: string[];
}

export type NodeGroups = Record<string, NodeGroupType>;


export const NODE_GROUPS: NodeGroups = {
    basic: {
        id: 'basic',
        name: 'Basic',
        description: 'Basic node types',
        types: ['Text']
    },
    assetTypes: {
        id: 'assetTypes',
        name: 'AssetTypes',
        description: 'Asset Types',
        types: []
    }
};