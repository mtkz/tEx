interface SvgProps {
  svgString: string
}

export const SvgRenderer: React.FC<SvgProps> = ({ svgString }) => {
  return (
    <div
      dangerouslySetInnerHTML={{ __html: svgString }}
      style={{ width: 'fit-content', height: '30px' }}
      className="max-w-[100px]"
    />
  )
}
