// app/components/RadialSeparators.tsx
'use client';
import React from 'react';

interface RadialSeparatorsProps {
    count: number;
    style?: React.CSSProperties;
}

const RadialSeparators: React.FC<RadialSeparatorsProps> = ({ count, style }) => {
    const separators = [];
    for (let i = 0; i < count; i++) {
        separators.push(
            <div
                key={i}
                style={{
                    position: 'absolute',
                    height: '100%',
                    width: '100%',
                    transform: `rotate(${(360 / count) * i}deg)`,
                    transformOrigin: '50% 50%',
                }}
            >
                <div
                    className='bg-content1'
                    style={{
                        ...style,
                        position: 'absolute',
                        top: -2,
                        left: '50%',
                        transform: 'translateX(-50%)',
                    }}
                />
            </div>
        );
    }
    return <>{separators}</>;
};

export default RadialSeparators;
