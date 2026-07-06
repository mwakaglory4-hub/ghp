<?php

namespace Database\Seeders;

use App\Models\Budget;
use App\Models\Facility;
use App\Models\FacilityNeed;
use App\Models\Feedback;
use App\Models\HealthProject;
use App\Models\Notification;
use App\Models\ProjectUpdate;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── 1. FACILITIES ──────────────────────────────────────
        $facilities = [
            ['facility_name' => 'Mount Meru Regional Hospital',  'facility_type' => 'hospital',      'ward' => 'Kati',      'phone' => '+255 27 250 8870'],
            ['facility_name' => 'Arusha District Hospital',      'facility_type' => 'hospital',      'ward' => 'Ngarenaro', 'phone' => '+255 27 250 1234'],
            ['facility_name' => 'Kaloleni Health Center',        'facility_type' => 'health_center', 'ward' => 'Kaloleni',  'phone' => '+255 27 250 5678'],
            ['facility_name' => 'Sekei Health Center',           'facility_type' => 'health_center', 'ward' => 'Sekei',     'phone' => '+255 27 250 9012'],
            ['facility_name' => 'Themi Community Clinic',        'facility_type' => 'clinic',        'ward' => 'Themi',     'phone' => '+255 27 250 3456'],
            ['facility_name' => 'Elerai Dispensary',             'facility_type' => 'dispensary',    'ward' => 'Elerai',    'phone' => '+255 27 250 7890'],
            ['facility_name' => 'Engutoto Dispensary',           'facility_type' => 'dispensary',    'ward' => 'Engutoto',  'phone' => null],
        ];

        foreach ($facilities as $f) {
            Facility::create($f);
        }

        // ── 2. USERS ───────────────────────────────────────────
        $password = Hash::make('admin123');

        $admin = User::create([
            'name'        => 'System Administrator',
            'email'       => 'admin@gmail.com',
            'password'    => $password,
            'role'        => 'admin',
            'facility_id' => null,
            'phone'       => '+255 712 000 001',
            'is_admin'    => 1,
            'status'      => 'active',
        ]);

        $coordinator1 = User::create([
            'name'        => 'Sarah Kimaro',
            'email'       => 'sarah@gmail.com',
            'password'    => $password,
            'role'        => 'coordinator',
            'facility_id' => null,
            'phone'       => '+255 712 000 003',
            'is_admin'    => 0,
            'status'      => 'active',
        ]);

        $coordinator2 = User::create([
            'name'        => 'John Mwangi',
            'email'       => 'john@gmail.com',
            'password'    => $password,
            'role'        => 'coordinator',
            'facility_id' => null,
            'phone'       => '+255 712 000 004',
            'is_admin'    => 0,
            'status'      => 'active',
        ]);

        $medical1 = User::create([
            'name'        => 'Dr. Amina Hassan',
            'email'       => 'amina@gmail.com',
            'password'    => $password,
            'role'        => 'medical_officer',
            'facility_id' => 1,
            'phone'       => '+255 712 000 005',
            'is_admin'    => 0,
            'status'      => 'active',
        ]);

        $medical2 = User::create([
            'name'        => 'Dr. Grace Lema',
            'email'       => 'grace@gmail.com',
            'password'    => $password,
            'role'        => 'medical_officer',
            'facility_id' => 2,
            'phone'       => '+255 712 000 006',
            'is_admin'    => 0,
            'status'      => 'active',
        ]);




        // ── 3. HEALTH PROJECTS ─────────────────────────────────
        $projects = [
            [
                'project_name'   => 'Construction of Kaloleni Dispensary',
                'project_type'   => 'construction',
                'facility_id'    => 3,
                'ward'           => 'Kaloleni',
                'description'    => 'Construction of a new dispensary to serve over 8,000 residents in Kaloleni ward.',
                'funding_source' => 'Government of Tanzania',
                'start_date'     => '2024-01-15',
                'end_date'       => '2024-12-31',
                'budget'         => 120000000,
                'progress'       => 65,
                'status'         => 'ongoing',
                'coordinator_id' => $coordinator1->id,
                'created_by'     => $admin->id,
            ],
            [
                'project_name'   => 'Procurement of X-Ray Equipment',
                'project_type'   => 'equipment',
                'facility_id'    => 1,
                'ward'           => 'Kati',
                'description'    => 'Procurement and installation of a digital X-Ray machine.',
                'funding_source' => 'World Health Organization (WHO)',
                'start_date'     => '2023-06-01',
                'end_date'       => '2024-03-30',
                'budget'         => 85000000,
                'progress'       => 100,
                'status'         => 'completed',
                'coordinator_id' => $coordinator2->id,
                'created_by'     => $admin->id,
            ],
            [
                'project_name'   => 'Vaccination Campaign — Polio Eradication',
                'project_type'   => 'campaign',
                'facility_id'    => 2,
                'ward'           => 'Ngarenaro',
                'description'    => 'Mass vaccination campaign targeting children under 5 years.',
                'funding_source' => 'UNICEF',
                'start_date'     => '2024-03-01',
                'end_date'       => '2024-09-30',
                'budget'         => 45000000,
                'progress'       => 48,
                'status'         => 'ongoing',
                'coordinator_id' => $coordinator1->id,
                'created_by'     => $admin->id,
            ],
            [
                'project_name'   => 'Renovation of Sekei Health Center',
                'project_type'   => 'renovation',
                'facility_id'    => 4,
                'ward'           => 'Sekei',
                'description'    => 'Complete renovation of the maternity ward and laboratory section.',
                'funding_source' => 'Local Government Budget',
                'start_date'     => '2024-08-01',
                'end_date'       => '2025-03-31',
                'budget'         => 60000000,
                'progress'       => 0,
                'status'         => 'planned',
                'coordinator_id' => $coordinator2->id,
                'created_by'     => $admin->id,
            ],
            [
                'project_name'   => 'Maternal Health Program — Themi Ward',
                'project_type'   => 'campaign',
                'facility_id'    => 5,
                'ward'           => 'Themi',
                'description'    => 'Antenatal care outreach program targeting expectant mothers.',
                'funding_source' => 'World Bank',
                'start_date'     => '2023-09-01',
                'end_date'       => '2024-02-28',
                'budget'         => 28000000,
                'progress'       => 30,
                'status'         => 'overdue',
                'coordinator_id' => $coordinator1->id,
                'created_by'     => $admin->id,
            ],
            [
                'project_name'   => 'Construction of Elerai Dispensary',
                'project_type'   => 'construction',
                'facility_id'    => 6,
                'ward'           => 'Elerai',
                'description'    => 'New dispensary construction to replace the aging structure.',
                'funding_source' => 'Government of Tanzania',
                'start_date'     => '2023-11-01',
                'end_date'       => '2024-10-31',
                'budget'         => 95000000,
                'progress'       => 82,
                'status'         => 'ongoing',
                'coordinator_id' => $coordinator2->id,
                'created_by'     => $admin->id,
            ],
            [
                'project_name'   => 'Medical Equipment — ICU Upgrade',
                'project_type'   => 'equipment',
                'facility_id'    => 1,
                'ward'           => 'Kati',
                'description'    => 'Upgrade of the ICU with modern life-support equipment.',
                'funding_source' => 'African Development Bank',
                'start_date'     => '2024-09-01',
                'end_date'       => '2025-06-30',
                'budget'         => 200000000,
                'progress'       => 0,
                'status'         => 'planned',
                'coordinator_id' => $coordinator1->id,
                'created_by'     => $admin->id,
            ],
            [
                'project_name'   => 'Malaria Prevention Campaign',
                'project_type'   => 'campaign',
                'facility_id'    => 2,
                'ward'           => 'Engutoto',
                'description'    => 'Distribution of mosquito nets and indoor residual spraying.',
                'funding_source' => 'Government of Tanzania',
                'start_date'     => '2023-07-01',
                'end_date'       => '2024-01-31',
                'budget'         => 32000000,
                'progress'       => 100,
                'status'         => 'completed',
                'coordinator_id' => $coordinator2->id,
                'created_by'     => $admin->id,
            ],
        ];

        $createdProjects = [];
        foreach ($projects as $p) {
            $createdProjects[] = HealthProject::create($p);
        }

        // ── 4. BUDGETS ─────────────────────────────────────────
        $spentAmounts = [78000000, 85000000, 22000000, 0, 12000000, 78000000, 0, 32000000];
        foreach ($createdProjects as $i => $project) {
            Budget::create([
                'project_id'       => $project->id,
                'allocated_amount' => $project->budget,
                'spent_amount'     => $spentAmounts[$i],
            ]);
        }

        // ── 5. PROJECT UPDATES ─────────────────────────────────
        $updates = [
            ['project_id' => $createdProjects[0]->id, 'progress_percentage' => 65, 'update_description' => 'Roofing structure completed for main ward building. Electrical wiring is underway.', 'challenges' => null,                        'budget_used' => 78000000, 'updated_by' => $coordinator1->id, 'update_date' => '2024-10-01'],
            ['project_id' => $createdProjects[0]->id, 'progress_percentage' => 50, 'update_description' => 'All exterior and interior walls completed. Windows and doors installed.',            'challenges' => null,                        'budget_used' => 60000000, 'updated_by' => $coordinator1->id, 'update_date' => '2024-08-15'],
            ['project_id' => $createdProjects[0]->id, 'progress_percentage' => 30, 'update_description' => 'Foundation work completed. Steel columns erected.',                                  'challenges' => 'Rainy season delay — 2 weeks.', 'budget_used' => 36000000, 'updated_by' => $coordinator1->id, 'update_date' => '2024-06-10'],
            ['project_id' => $createdProjects[2]->id, 'progress_percentage' => 48, 'update_description' => 'Vaccination teams deployed to 3 wards. 4,800 children vaccinated.',                'challenges' => null,                        'budget_used' => 22000000, 'updated_by' => $coordinator1->id, 'update_date' => '2024-07-01'],
            ['project_id' => $createdProjects[4]->id, 'progress_percentage' => 30, 'update_description' => 'Outreach sessions conducted in 2 sub-wards. 300 expectant mothers reached.',       'challenges' => 'Funding delays affecting supplies.', 'budget_used' => 12000000, 'updated_by' => $coordinator1->id, 'update_date' => '2023-12-01'],
            ['project_id' => $createdProjects[5]->id, 'progress_percentage' => 82, 'update_description' => 'Roofing completed. Interior plastering underway. Electrical work 60% done.',        'challenges' => null,                        'budget_used' => 78000000, 'updated_by' => $coordinator2->id, 'update_date' => '2024-10-01'],
            ['project_id' => $createdProjects[7]->id, 'progress_percentage' => 100, 'update_description' => 'Campaign completed. 12,000 mosquito nets distributed across Engutoto ward.',        'challenges' => null,                        'budget_used' => 32000000, 'updated_by' => $coordinator2->id, 'update_date' => '2024-01-31'],
        ];

        foreach ($updates as $u) {
            ProjectUpdate::create($u);
        }

        // ── 6. FEEDBACK ────────────────────────────────────────
        $feedbacks = [
            ['project_id' => $createdProjects[0]->id, 'citizen_name' => 'Anonymous',  'comment' => 'The construction is progressing well. Very happy to see the government investing in our community.', 'category' => 'general',  'rating' => 5, 'status' => 'pending',  'admin_response' => null,                                                                                       'responded_by' => null,        'responded_at' => null],
            ['project_id' => $createdProjects[0]->id, 'citizen_name' => 'John Mwangi', 'comment' => 'There is a lot of dust from the construction site affecting our children at the nearby school.',         'category' => 'issue',    'rating' => 2, 'status' => 'reviewed', 'admin_response' => 'We have instructed the contractor to water the site and erect dust barriers.',              'responded_by' => $admin->id,  'responded_at' => now()],
            ['project_id' => $createdProjects[2]->id, 'citizen_name' => 'Anonymous',  'comment' => 'Can the campaign be extended to Oloirien ward? Many families there are affected by polio.',              'category' => 'question', 'rating' => 4, 'status' => 'resolved', 'admin_response' => 'We are planning to extend the campaign to Oloirien ward in the next phase.',              'responded_by' => $admin->id,  'responded_at' => now()],
            ['project_id' => $createdProjects[4]->id, 'citizen_name' => 'Mama Grace', 'comment' => 'Why has this program stopped? Pregnant women in Themi still need antenatal care urgently.',              'category' => 'issue',    'rating' => 2, 'status' => 'pending',  'admin_response' => null,                                                                                       'responded_by' => null,        'responded_at' => null],
            ['project_id' => $createdProjects[7]->id, 'citizen_name' => 'Anonymous',  'comment' => 'Excellent initiative! The vaccination team was very professional. Thank you!',                           'category' => 'general',  'rating' => 5, 'status' => 'resolved', 'admin_response' => 'Thank you for your kind words. We are committed to providing quality health services.', 'responded_by' => $admin->id,  'responded_at' => now()],
        ];

        foreach ($feedbacks as $fb) {
            Feedback::create($fb);
        }

        // ── 7. FACILITY NEEDS ──────────────────────────────────
        $needs = [
            ['facility_id' => 1, 'submitted_by' => $medical1->id, 'need_title' => 'ICU Equipment',           'need_type' => 'equipment',    'description' => 'Urgently need ventilators, heart monitors and infusion pumps for our ICU.',             'quantity' => '5 units',   'priority' => 'high',   'status' => 'received',   'admin_response' => null,                                                                'responded_by' => null,       'linked_project' => $createdProjects[6]->id],
            ['facility_id' => 4, 'submitted_by' => $medical2->id, 'need_title' => 'Laboratory Renovation',   'need_type' => 'construction', 'description' => 'The laboratory section needs complete renovation including flooring and workbenches.',   'quantity' => 'N/A',       'priority' => 'medium', 'status' => 'inprogress', 'admin_response' => 'We have received your request and are including it in the next budget cycle.', 'responded_by' => $admin->id, 'linked_project' => null],
            ['facility_id' => 2, 'submitted_by' => $medical2->id, 'need_title' => 'Medicine Supply — ARVs',  'need_type' => 'medicine',     'description' => 'Urgent need for ARVs. Current stock will last only 2 weeks.',                           'quantity' => '500 bottles', 'priority' => 'high',   'status' => 'approved',   'admin_response' => 'Approved. Medicine delivery scheduled for October 10, 2024.',               'responded_by' => $admin->id, 'linked_project' => null],
            ['facility_id' => 3, 'submitted_by' => $medical1->id, 'need_title' => 'Maternity Ward Equipment', 'need_type' => 'equipment',    'description' => 'Need delivery beds, baby incubators, and fetal monitors for the new maternity ward.',   'quantity' => '10 sets',   'priority' => 'medium', 'status' => 'received',   'admin_response' => null,                                                                'responded_by' => null,       'linked_project' => $createdProjects[0]->id],
            ['facility_id' => 6, 'submitted_by' => $medical2->id, 'need_title' => 'X-Ray Machine Maintenance', 'need_type' => 'equipment',   'description' => 'The X-Ray machine needs annual maintenance service.',                                    'quantity' => '1 service', 'priority' => 'low',    'status' => 'approved',   'admin_response' => 'Approved. Maintenance team scheduled for October 15, 2024.',               'responded_by' => $admin->id, 'linked_project' => null],
        ];

        foreach ($needs as $n) {
            FacilityNeed::create($n);
        }

        // ── 8. NOTIFICATIONS ───────────────────────────────────
        $notifications = [
            // Admin notifications
            ['user_id' => $admin->id,        'title' => 'Project Overdue',       'message' => 'Maternal Health Program — Themi Ward is overdue. Immediate action required.',                                          'type' => 'deadline',     'color' => 'red',    'is_read' => 0, 'sms_sent' => 1, 'sms_status' => 'sent'],
            ['user_id' => $admin->id,        'title' => 'Deadline Approaching',  'message' => 'Construction of Elerai Dispensary ends in 7 days (Oct 31, 2024). Currently at 82%.',                                  'type' => 'deadline',     'color' => 'yellow', 'is_read' => 0, 'sms_sent' => 1, 'sms_status' => 'sent'],
            ['user_id' => $admin->id,        'title' => 'New Citizen Feedback',  'message' => 'A new feedback has been submitted for Kaloleni Dispensary project.',                                                   'type' => 'feedback',     'color' => 'blue',   'is_read' => 0, 'sms_sent' => 0, 'sms_status' => 'pending'],
            ['user_id' => $admin->id,        'title' => 'Progress Update',       'message' => 'Sarah Kimaro submitted a progress update for Construction of Kaloleni Dispensary — 65%.',                              'type' => 'project',      'color' => 'green',  'is_read' => 1, 'sms_sent' => 0, 'sms_status' => 'pending'],
            ['user_id' => $admin->id,        'title' => 'New Facility Need',     'message' => 'Dr. Amina Hassan submitted a new facility need: ICU Equipment for Mount Meru Regional Hospital.',                      'type' => 'facility_need', 'color' => 'blue',   'is_read' => 1, 'sms_sent' => 0, 'sms_status' => 'pending'],
            // Coordinator notifications
            ['user_id' => $coordinator1->id, 'title' => 'Project Assigned',      'message' => 'You have been assigned as coordinator for Polio Vaccination Campaign project.',                                        'type' => 'project',      'color' => 'green',  'is_read' => 1, 'sms_sent' => 1, 'sms_status' => 'sent'],
            ['user_id' => $coordinator1->id, 'title' => 'Deadline Approaching',  'message' => 'Your project Elerai Dispensary ends in 7 days. Currently at 82%.',                                                    'type' => 'deadline',     'color' => 'yellow', 'is_read' => 0, 'sms_sent' => 1, 'sms_status' => 'sent'],
            ['user_id' => $coordinator1->id, 'title' => 'Project Overdue',       'message' => 'Maternal Health Program — Themi Ward is overdue. Please update progress immediately.',                                 'type' => 'deadline',     'color' => 'red',    'is_read' => 0, 'sms_sent' => 1, 'sms_status' => 'sent'],
            // Medical officer notifications
            ['user_id' => $medical1->id,     'title' => 'Need Status Updated',   'message' => 'Your facility need (ICU Equipment) has been received and is under review.',                                           'type' => 'facility_need', 'color' => 'blue',   'is_read' => 1, 'sms_sent' => 1, 'sms_status' => 'sent'],
            ['user_id' => $medical2->id,     'title' => 'Need Approved',         'message' => 'Your facility need (Medicine Supply — ARVs) has been approved. Delivery scheduled for Oct 10.',                       'type' => 'facility_need', 'color' => 'green',  'is_read' => 0, 'sms_sent' => 1, 'sms_status' => 'sent'],
        ];

        foreach ($notifications as $n) {
            Notification::create($n);
        }

        $this->command->info('✅ Database seeded successfully!');
        $this->command->info('──────────────────────────────────────');
        $this->command->info('📧 admin@gmail.com    | admin123  (Admin)');
        $this->command->info('📧 sarah@gmail.com    | admin123  (Coordinator)');
        $this->command->info('📧 john@gmail.com     | admin123  (Coordinator)');
        $this->command->info('📧 amina@gmail.com    | admin123  (Medical Officer)');
        $this->command->info('📧 grace@gmail.com    | admin123  (Medical Officer)');
        $this->command->info('──────────────────────────────────────');
    }
}
