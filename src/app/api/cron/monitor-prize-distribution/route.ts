import { NextRequest, NextResponse } from "next/server";
import { requireCronApiKey } from '@/lib/api-auth';
import { monitorPrizeDistribution } from '@/services/prize-monitor-service';

// This API route is designed to be called by a scheduled job (e.g., cron)
// It checks for contest entries that should have received prizes but didn't
export async function GET(req: NextRequest) {
  try {
    const authError = requireCronApiKey(req);
    if (authError) return authError;

    const url = new URL(req.url);
    const daysParam = url.searchParams.get('days');
    const parsedDays = daysParam ? Number.parseInt(daysParam, 10) : 7;
    const days = Number.isInteger(parsedDays)
      ? Math.min(Math.max(parsedDays, 1), 30)
      : 7;

    console.log(
      `Running prize distribution monitoring for the last ${days} days`
    );

    // Run the monitoring process
    const result = await monitorPrizeDistribution(days);

    return NextResponse.json({
      success: true,
      message: `Prize distribution monitoring completed. Found ${result.totalIssuesFound} issues across ${result.contestsWithIssues} contests.`,
      result,
    });
  } catch (error) {
    console.error('Error running prize distribution monitoring:', error);
    return NextResponse.json(
      { error: 'Failed to run prize distribution monitoring' },
      { status: 500 }
    );
  }
}
