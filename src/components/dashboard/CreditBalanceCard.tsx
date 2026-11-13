import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet } from "lucide-react";

interface CreditBalanceCardProps {
  balance: number;
  email?: string;
  loading?: boolean;
  onTopUpClick: () => void;
}

export const CreditBalanceCard = ({ balance, email, loading, onTopUpClick }: CreditBalanceCardProps) => {
  return (
    <div className="relative p-[1.5px] rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 shadow-xl shadow-indigo-950/20 transition-all duration-300 hover:shadow-indigo-500/20 dashboard-card-hover group">
      <Card className="rounded-[calc(1rem-1.5px)] bg-card border-0 shadow-none h-full">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-xl font-semibold text-foreground">Credit Balance</CardTitle>
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500/15 to-purple-500/15 border border-indigo-500/30 flex items-center justify-center shadow-xs">
            <Wallet className="h-5 w-5 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div>
              <p className="text-sm text-muted-foreground">Loading balance...</p>
            </div>
          ) : (
            <>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  Available Balance
                </p>
                <p className="text-4xl font-bold text-foreground">
                  {balance} Cr.
                </p>
                {email && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {email}
                  </p>
                )}
              </div>
              
              <Button 
                onClick={onTopUpClick}
                className="w-full topup-submit-button text-white font-semibold py-6 text-base rounded-xl transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] shadow-lg"
              >
                + Credit Topup
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
