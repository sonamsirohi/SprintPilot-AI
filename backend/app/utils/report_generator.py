import os
from datetime import datetime

from reportlab.lib.pagesizes import A4
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle
)
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet

from openpyxl import Workbook

from pptx import Presentation


REPORT_FOLDER = "generated_reports"

os.makedirs(REPORT_FOLDER, exist_ok=True)


def generate_pdf(
    file_path,
    project,
    tasks,
    sprints,
    report_type,
    ai_summary
):
    styles = getSampleStyleSheet()

    document = SimpleDocTemplate(
        file_path,
        pagesize=A4
    )

    elements = []

    elements.append(
        Paragraph(
            report_type,
            styles["Title"]
        )
    )

    elements.append(Spacer(1, 20))

    elements.append(
        Paragraph(
            f"<b>Project:</b> {project.name}",
            styles["Normal"]
        )
    )

    elements.append(
        Paragraph(
            f"<b>Project Type:</b> {project.project_type}",
            styles["Normal"]
        )
    )

    elements.append(
        Paragraph(
            f"<b>Methodology:</b> {project.methodology}",
            styles["Normal"]
        )
    )

    elements.append(
        Paragraph(
            f"<b>Status:</b> {project.status}",
            styles["Normal"]
        )
    )

    elements.append(
        Paragraph(
            f"<b>Priority:</b> {project.priority}",
            styles["Normal"]
        )
    )

    elements.append(Spacer(1, 20))

    completed_tasks = len([
        task for task in tasks
        if task.status.lower() == "completed"
    ])

    overdue_tasks = 0

    today = datetime.now().date()

    for task in tasks:
        if (
            task.due_date
            and task.due_date < today
            and task.status.lower() != "completed"
        ):
            overdue_tasks += 1

    elements.append(
        Paragraph(
            "Project Statistics",
            styles["Heading2"]
        )
    )

    statistics = [
        ["Metric", "Value"],
        ["Total Tasks", str(len(tasks))],
        ["Completed Tasks", str(completed_tasks)],
        ["Overdue Tasks", str(overdue_tasks)],
        ["Total Sprints", str(len(sprints))]
    ]

    table = Table(statistics)

    table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.lightgrey),
            ("GRID", (0, 0), (-1, -1), 1, colors.grey),
            ("PADDING", (0, 0), (-1, -1), 6)
        ])
    )

    elements.append(table)

    elements.append(Spacer(1, 20))

    if ai_summary:

        elements.append(
            Paragraph(
                "AI Summary",
                styles["Heading2"]
            )
        )

        elements.append(
            Paragraph(
                ai_summary.replace("\n", "<br/>"),
                styles["Normal"]
            )
        )

        elements.append(Spacer(1, 20))

    if tasks:

        elements.append(
            Paragraph(
                "Tasks",
                styles["Heading2"]
            )
        )

        task_data = [
            [
                "Task",
                "Status",
                "Priority",
                "Story Points"
            ]
        ]

        for task in tasks:

            task_data.append([
                task.title,
                task.status,
                task.priority,
                str(task.story_points or 0)
            ])

        task_table = Table(task_data)

        task_table.setStyle(
            TableStyle([
                (
                    "BACKGROUND",
                    (0, 0),
                    (-1, 0),
                    colors.lightgrey
                ),
                (
                    "GRID",
                    (0, 0),
                    (-1, -1),
                    1,
                    colors.grey
                ),
                (
                    "PADDING",
                    (0, 0),
                    (-1, -1),
                    5
                )
            ])
        )

        elements.append(task_table)

    document.build(elements)


def generate_excel(
    file_path,
    project,
    tasks,
    sprints,
    report_type
):
    workbook = Workbook()

    worksheet = workbook.active
    worksheet.title = "Report"

    worksheet.append([
        "Report",
        report_type
    ])

    worksheet.append([
        "Project",
        project.name
    ])

    worksheet.append([
        "Project Type",
        project.project_type
    ])

    worksheet.append([
        "Methodology",
        project.methodology
    ])

    worksheet.append([
        "Status",
        project.status
    ])

    worksheet.append([
        "Priority",
        project.priority
    ])

    worksheet.append([])

    worksheet.append([
        "Tasks"
    ])

    worksheet.append([
        "ID",
        "Title",
        "Status",
        "Priority",
        "Story Points",
        "Sprint",
        "Due Date"
    ])

    for task in tasks:

        worksheet.append([
            task.id,
            task.title,
            task.status,
            task.priority,
            task.story_points or 0,
            task.sprint or "Backlog",
            str(task.due_date)
            if task.due_date
            else ""
        ])

    sprint_sheet = workbook.create_sheet(
        title="Sprints"
    )

    sprint_sheet.append([
        "ID",
        "Name",
        "Duration",
        "Start Date",
        "End Date",
        "Goal",
        "Story Points",
        "Status"
    ])

    for sprint in sprints:

        sprint_sheet.append([
            sprint.id,
            sprint.name,
            sprint.duration,
            str(sprint.start_date)
            if sprint.start_date
            else "",
            str(sprint.end_date)
            if sprint.end_date
            else "",
            sprint.goal,
            sprint.planned_story_points or 0,
            sprint.status
        ])

    workbook.save(file_path)


def generate_ppt(
    file_path,
    project,
    tasks,
    sprints,
    ai_summary
):
    presentation = Presentation()

    slide = presentation.slides.add_slide(
        presentation.slide_layouts[0]
    )

    slide.shapes.title.text = (
        f"Executive Summary - {project.name}"
    )

    slide.placeholders[1].text = (
        "SprintPilot AI"
    )

    completed_tasks = len([
        task for task in tasks
        if task.status.lower() == "completed"
    ])

    total_story_points = sum(
        task.story_points or 0
        for task in tasks
    )

    slide = presentation.slides.add_slide(
        presentation.slide_layouts[1]
    )

    slide.shapes.title.text = "Project Overview"

    slide.placeholders[1].text = (
        f"Project: {project.name}\n"
        f"Type: {project.project_type}\n"
        f"Methodology: {project.methodology}\n"
        f"Status: {project.status}\n"
        f"Priority: {project.priority}"
    )

    slide = presentation.slides.add_slide(
        presentation.slide_layouts[1]
    )

    slide.shapes.title.text = "Key Metrics"

    slide.placeholders[1].text = (
        f"Total Tasks: {len(tasks)}\n"
        f"Completed Tasks: {completed_tasks}\n"
        f"Total Sprints: {len(sprints)}\n"
        f"Story Points: {total_story_points}"
    )

    slide = presentation.slides.add_slide(
        presentation.slide_layouts[1]
    )

    slide.shapes.title.text = "AI Project Insights"

    slide.placeholders[1].text = (
        ai_summary
        if ai_summary
        else "No AI summary available."
    )

    presentation.save(file_path)