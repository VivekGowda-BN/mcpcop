export default function Terminal({
  command,
  output,
}: {
  command: string;
  output: string;
}) {
  return (
    <pre>
      <span className="prompt">$ {command}</span>
      {"\n"}
      {output}
    </pre>
  );
}
