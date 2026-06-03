import { Request, Response } from 'express';
import * as mechanicService from '../services/mechanic.service';

// GET /api/v1/mechanic/profile
export const getProfile = async (req: Request, res: Response) => {
  try {
    const profile = await mechanicService.getMechanicProfile(req.user!.id);
    res.json({ data: profile });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
};

// GET /api/v1/mechanic/jobs (?status=TODO)
export const getJobs = async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    const jobs = await mechanicService.getMechanicJobs(
      req.user!.id,
      status as string | undefined
    );
    res.json({ data: jobs });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/v1/mechanic/jobs/active
export const getActiveJob = async (req: Request, res: Response) => {
  try {
    const job = await mechanicService.getMechanicActiveJob(req.user!.id);
    res.json({ data: job });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/v1/mechanic/jobs/:id
export const getJobDetail = async (req: Request, res: Response) => {
  try {
    const job = await mechanicService.getJobDetail(req.user!.id, req.params.id as string);
    res.json({ data: job });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
};

// PUT /api/v1/mechanic/jobs/:id/start
export const startJob = async (req: Request, res: Response) => {
  try {
    const job = await mechanicService.startJob(req.user!.id, req.params.id as string);
    res.json({ message: 'Pekerjaan dimulai.', data: job });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// PUT /api/v1/mechanic/jobs/:id/complete
export const completeJob = async (req: Request, res: Response) => {
  try {
    const { notes } = req.body;
    const job = await mechanicService.completeJob(req.user!.id, req.params.id as string, notes);
    res.json({ message: 'Pekerjaan selesai.', data: job });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};
