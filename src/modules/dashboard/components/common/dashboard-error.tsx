interface Props {
  message: string;
}

export const DashboardError = ({ message }: Props) => (
  <p className="py-8 text-center text-sm text-destructive">{message}</p>
);
