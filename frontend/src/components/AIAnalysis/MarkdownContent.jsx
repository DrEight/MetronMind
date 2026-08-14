import ReactMarkdown from 'react-markdown'

/** Renders AI-generated Markdown with styling matching the app's dark theme. */
export default function MarkdownContent({ children }) {
  return (
    <ReactMarkdown components={components}>{children}</ReactMarkdown>
  )
}

const components = {
  h1: (props) => <h3 style={styles.heading} {...props} />,
  h2: (props) => <h3 style={styles.heading} {...props} />,
  h3: (props) => <h4 style={styles.subheading} {...props} />,
  p: (props) => <p style={styles.paragraph} {...props} />,
  ul: (props) => <ul style={styles.list} {...props} />,
  ol: (props) => <ol style={styles.list} {...props} />,
  li: (props) => <li style={styles.listItem} {...props} />,
  strong: (props) => <strong style={styles.strong} {...props} />,
  a: (props) => <a style={styles.link} target="_blank" rel="noreferrer" {...props} />,
}

const styles = {
  heading: {
    color: '#f1f5f9',
    fontSize: '16px',
    fontWeight: 700,
    margin: '18px 0 8px',
  },
  subheading: {
    color: '#e2e8f0',
    fontSize: '14px',
    fontWeight: 700,
    margin: '14px 0 6px',
  },
  paragraph: {
    color: '#e2e8f0',
    fontSize: '14px',
    lineHeight: 1.6,
    margin: '0 0 10px',
  },
  list: {
    color: '#e2e8f0',
    fontSize: '14px',
    lineHeight: 1.6,
    margin: '0 0 10px',
    paddingLeft: '20px',
  },
  listItem: { marginBottom: '4px' },
  strong: { color: '#f1f5f9', fontWeight: 700 },
  link: { color: '#a5b4fc' },
}
