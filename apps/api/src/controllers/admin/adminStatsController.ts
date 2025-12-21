import { Request, Response } from 'express';
import { AdminStatsService } from '../../services/adminStatsService';

export const getOverview = async (req: Request, res: Response) => {
    try {
        const { startDate, endDate } = req.query;
        const s = startDate ? new Date(startDate as string) : undefined;
        const e = endDate ? new Date(endDate as string) : undefined;

        const stats = await AdminStatsService.getStatsOverview(s, e);
        res.json({
            status: 'success',
            data: stats,
        });
    } catch (error) {
        console.error('Error fetching admin stats:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch statistics',
        });
    }
};

export const getGrowth = async (req: Request, res: Response) => {
    try {
        const { endDate } = req.query;
        const e = endDate ? new Date(endDate as string) : undefined;
        const data = await AdminStatsService.getGrowthStats(undefined, e);
        res.json({ status: 'success', data });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to fetch growth stats' });
    }
};

export const getRevenue = async (req: Request, res: Response) => {
    try {
        const { endDate } = req.query;
        const e = endDate ? new Date(endDate as string) : undefined;
        const data = await AdminStatsService.getRevenueStats(undefined, e);
        res.json({ status: 'success', data });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to fetch revenue stats' });
    }
};

export const getTopTemplates = async (req: Request, res: Response) => {
    try {
        const data = await AdminStatsService.getTopTemplates();
        res.json({ status: 'success', data });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to fetch top templates' });
    }
};

export const getChurnRate = async (req: Request, res: Response) => {
    try {
        const rate = await AdminStatsService.getChurnRate();
        res.json({ status: 'success', data: { churnRate: rate } });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to fetch churn rate' });
    }
};

export const exportData = async (req: Request, res: Response) => {
    try {
        const type = (req.query.type as any) || 'users';
        const csv = await AdminStatsService.getExportData(type);

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=report-${type}-${new Date().toISOString().split('T')[0]}.csv`);
        res.status(200).send(csv);
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to export data' });
    }
};
