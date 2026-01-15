// ShapeTypes.ts
export enum NodeShape {
    RECTANGLE = 'rectangle',
    ROUNDED = 'rounded',
    CIRCLE = 'circle',
    DIAMOND = 'diamond',
    HEXAGON = 'hexagon',
    PARALLELOGRAM = 'parallelogram'
  }
  
  export interface ShapeStyle {
    container: React.CSSProperties;
    path?: string; 
  }
  
  export const getShapeStyle = (shape: NodeShape): ShapeStyle => {
    switch (shape) {
      case NodeShape.RECTANGLE:
        return {
          container: {
            borderRadius: '0px',
          }
        };
      case NodeShape.ROUNDED:
        return {
          container: {
            borderRadius: '8px',
          }
        };
      case NodeShape.CIRCLE:
        return {
          container: {
            borderRadius: '50%',
            width: '140px',
            height: '140px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }
        };
      case NodeShape.DIAMOND:
        return {
          container: {
            transform: 'rotate(45deg)',
            width: '100px',
            height: '100px',
          },
          path: 'M0,50 L50,0 L100,50 L50,100 Z'
        };
      case NodeShape.HEXAGON:
        return {
          container: {
            clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
            width: '140px',
            height: '120px',
          }
        };
      case NodeShape.PARALLELOGRAM:
        return {
          container: {
            transform: 'skew(-20deg)',
            width: '160px',
            height: '60px',
          }
        };
      default:
        return {
          container: {
            borderRadius: '4px',
          }
        };
    }
  };